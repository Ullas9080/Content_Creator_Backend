import { Injectable, UnauthorizedException } from '@nestjs/common';
import { google } from 'googleapis';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../schemas/user.schema';

@Injectable()
export class YoutubeService {
  constructor(@InjectRepository(User) private userModel: Repository<User>) {}

  async getYoutubeStats(userId: string) {
    const user = await this.userModel.findOneBy({ _id: userId });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.accessToken) {
      console.warn(`User ${user.email} has no YouTube accessToken`);
      return user;
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ 
      access_token: user.accessToken,
      refresh_token: user.refreshToken 
    });

    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

    try {
      console.log(`Calling YouTube API for user: ${user.email}`);
      const response = await youtube.channels.list({
        part: ['statistics', 'snippet'],
        mine: true,
      });

      const channel = response.data.items?.[0];
      if (channel) {
        console.log(`Successfully fetched YouTube stats for: ${channel.snippet?.title}`);
        user.subscriberCount = channel.statistics?.subscriberCount || '0';
        user.viewCount = channel.statistics?.viewCount || '0';
        user.videoCount = channel.statistics?.videoCount || '0';
        user.youtubeChannelName = channel.snippet?.title || '';
        user.youtubeChannelId = channel.id || '';
        await this.userModel.save(user);
      } else {
        console.warn(`No channel found for user: ${user.email}. items array is empty.`);
      }
      
      return user;
    } catch (error) {
      console.error(`YouTube API Error for ${user.email}:`, error.response?.data || error.message);
      return user;
    }
  }
}
