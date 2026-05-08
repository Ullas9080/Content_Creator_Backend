import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../schemas/user.schema';
import { SocialMedia } from '../schemas/social-media.schema';

@Injectable()
export class YoutubeService {
  constructor(
    @InjectRepository(User) private userModel: Repository<User>,
    @InjectRepository(SocialMedia) private socialMediaModel: Repository<SocialMedia>,
    private configService: ConfigService,
  ) {}

  private async getOAuth2Client(socialMedia: SocialMedia) {
    const oauth2Client = new google.auth.OAuth2(
      this.configService.get('CLIENT_ID'),
      this.configService.get('CLIENT_SECRET'),
      this.configService.get('GOOGLE_CALLBACK_URL')
    );

    oauth2Client.setCredentials({
      access_token: socialMedia.accessToken,
      refresh_token: socialMedia.refreshToken,
    });

    // Automatically update tokens in DB when they are refreshed
    oauth2Client.on('tokens', async (tokens) => {
      let updated = false;
      if (tokens.refresh_token) {
        socialMedia.refreshToken = tokens.refresh_token;
        updated = true;
      }
      if (tokens.access_token) {
        socialMedia.accessToken = tokens.access_token;
        updated = true;
      }
      if (updated) {
        await this.socialMediaModel.save(socialMedia);
        console.log(`YouTube tokens refreshed and saved for account: ${socialMedia.displayName}`);
      }
    });

    return oauth2Client;
  }

  async getYoutubeStats(userId: string) {
    const user = await this.userModel.findOne({ where: { _id: userId }, relations: ['socialMedia'] });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    let youtubeAccount = user.socialMedia?.find(sm => sm.platform === 'youtube');
    
    if (!youtubeAccount || !youtubeAccount.accessToken) {
      console.warn(`User ${user.email} has no YouTube account connected or no accessToken`);
      return user;
    }

    const oauth2Client = await this.getOAuth2Client(youtubeAccount);

    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

    try {
      console.log(`Calling YouTube API for user: ${user.email}`);
      
      const channelResponse = await youtube.channels.list({
        part: ['statistics', 'snippet', 'contentDetails'],
        mine: true,
      });

      const channel = channelResponse.data.items?.[0];
      if (channel) {
        console.log(`Successfully fetched YouTube stats for: ${channel.snippet?.title}`);
        youtubeAccount.subscriberCount = channel.statistics?.subscriberCount || '0';
        youtubeAccount.viewCount = channel.statistics?.viewCount || '0';
        youtubeAccount.videoCount = channel.statistics?.videoCount || '0';
        youtubeAccount.displayName = channel.snippet?.title || '';
        youtubeAccount.youtubeChannelId = channel.id || '';
        youtubeAccount.photo = channel.snippet?.thumbnails?.default?.url || '';
        
        await this.socialMediaModel.save(youtubeAccount);
      } else {
        console.warn(`No channel found for user: ${user.email}. items array is empty.`);
      }
      
      return await this.userModel.findOne({ where: { _id: userId }, relations: ['socialMedia'] });
    } catch (error) {
      console.error(`YouTube API Error for ${user.email}:`, error.response?.data || error.message);
      return user;
    }
  }

  async getYoutubeChannelData(userId: string) {
    const user = await this.userModel.findOne({ where: { _id: userId }, relations: ['socialMedia'] });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    try {
      const youtubeAccount = user.socialMedia?.find(sm => sm.platform === 'youtube');
      if (!youtubeAccount || !youtubeAccount.displayName) {
        console.warn(`User ${user.email} has no YouTube channel data stored`);
        return null;
      }

      const result = {
        channelName: youtubeAccount.displayName || '',
        channelId: youtubeAccount.youtubeChannelId || youtubeAccount.platformId || '',
        subscriberCount: youtubeAccount.subscriberCount || '0',
        viewCount: youtubeAccount.viewCount || '0',
        videoCount: youtubeAccount.videoCount || '0',
        thumbnail: youtubeAccount.photo || '',
      };
      return result;
    } catch (error) {
      console.error(`Error parsing YouTube channel data for ${user.email}:`, error);
      return null;
    }
  }

  async getFirstAvailableChannelData() {
    try {
      const socialMedia = await this.socialMediaModel.findOne({
        where: { platform: 'youtube' },
        order: { createdAt: 'DESC' },
      });

      if (!socialMedia || !socialMedia.displayName) {
        console.log('No user with YouTube data found');
        return null;
      }

      return {
        channelName: socialMedia.displayName || '',
        channelId: socialMedia.youtubeChannelId || socialMedia.platformId || '',
        subscriberCount: socialMedia.subscriberCount || '0',
        viewCount: socialMedia.viewCount || '0',
        videoCount: socialMedia.videoCount || '0',
        thumbnail: socialMedia.photo || '',
      };
    } catch (error) {
      console.error('Error getting first available channel data:', error);
      return null;
    }
  }

  async getYoutubeVideos(userId: string) {
    try {
      const user = await this.userModel.findOne({ where: { _id: userId }, relations: ['socialMedia'] });
      if (!user) return [];

      const socialMedia = user.socialMedia?.find(sm => sm.platform === 'youtube');
      if (!socialMedia || !socialMedia.accessToken) {
        return [];
      }

      const oauth2Client = await this.getOAuth2Client(socialMedia);
      const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

      // First get the uploads playlist ID
      const channelResponse = await youtube.channels.list({
        part: ['contentDetails'],
        mine: true,
      });

      const uploadsPlaylistId = channelResponse.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
      if (!uploadsPlaylistId) return [];

      // Get recent videos from uploads playlist
      const playlistResponse = await youtube.playlistItems.list({
        playlistId: uploadsPlaylistId,
        part: ['snippet', 'contentDetails'],
        maxResults: 6,
      });

      const videoIds = playlistResponse.data.items
        ?.map((item: any) => item.contentDetails?.videoId)
        .filter(Boolean) || [];

      if (videoIds.length === 0) return [];

      // Get video statistics
      const statsResponse = await youtube.videos.list({
        id: videoIds,
        part: ['statistics', 'snippet', 'contentDetails'],
      });

      return statsResponse.data.items?.map((video: any) => ({
        videoId: video.id,
        title: video.snippet?.title,
        thumbnail: video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.default?.url,
        publishedAt: video.snippet?.publishedAt,
        views: video.statistics?.viewCount || '0',
        likes: video.statistics?.likeCount || '0',
        comments: video.statistics?.commentCount || '0',
        duration: video.contentDetails?.duration,
      })) || [];
    } catch (error) {
      console.error(`Error fetching YouTube videos for user ${userId}:`, error.message);
      return [];
    }
  }

  async getFirstAvailableVideos() {
    try {
      const socialMedia = await this.socialMediaModel.findOne({
        where: { platform: 'youtube' },
        order: { createdAt: 'DESC' },
      });

      if (!socialMedia || !socialMedia.userId) {
        return [];
      }

      return this.getYoutubeVideos(socialMedia.userId);
    } catch (error) {
      console.error('Error in getFirstAvailableVideos:', error.message);
      return [];
    }
  }
}
