import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '../schemas/user.schema';
import { SocialMedia } from '../schemas/social-media.schema';
import { YoutubeService } from '../analytics/youtube.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userModel: Repository<User>,
    @InjectRepository(SocialMedia) private socialMediaModel: Repository<SocialMedia>,
    private jwtService: JwtService,
    private youtubeService: YoutubeService,
  ) {}

  async findOrCreateUser(profile: {
    googleId: string;
    email: string;
    displayName: string;
    photo: string;
    accessToken: string;
    refreshToken: string;
  }, currentUserId?: string): Promise<User> {
    // Check if user already has this youtube account linked.
    // Keep google account identity stable and independent from youtube channel ID.
    let socialMedia = await this.socialMediaModel.findOne({
      where: { googleAccountId: profile.googleId, platform: 'youtube' },
      relations: ['user'],
    });
    if (!socialMedia) {
      // Backward compatibility for old rows before googleAccountId field existed.
      socialMedia = await this.socialMediaModel.findOne({
        where: { platformId: profile.googleId, platform: 'youtube' },
        relations: ['user'],
      });
    }
    
    let user: User | null = null;
    
    if (currentUserId) {
      user = await this.userModel.findOneBy({ _id: currentUserId });
    }
    
    if (!socialMedia) {
      if (!user) {
        // Look for user by email if not logged in
        user = await this.userModel.findOneBy({ email: profile.email });
        
        if (!user) {
          // Create new user
          user = await this.userModel.save(this.userModel.create({
            email: profile.email,
            displayName: profile.displayName,
            photo: profile.photo,
          }));
        }
      }

      // Create new social media record linked to user
      socialMedia = this.socialMediaModel.create({
        user,
        userId: user._id,
        platform: 'youtube',
        platformId: profile.googleId,
        googleAccountId: profile.googleId,
        email: profile.email,
        displayName: profile.displayName,
        photo: profile.photo,
        accessToken: profile.accessToken,
        refreshToken: profile.refreshToken,
      });
      await this.socialMediaModel.save(socialMedia);
    } else {
      // If socialMedia exists, update tokens
      socialMedia.accessToken = profile.accessToken;
      if (profile.refreshToken) socialMedia.refreshToken = profile.refreshToken;
      socialMedia.googleAccountId = profile.googleId;
      
      // If we are logged in as a DIFFERENT user, we might want to re-link? 
      // For now, let's just update the tokens of whoever owns it.
      await this.socialMediaModel.save(socialMedia);
      user = socialMedia.user;
    }
    
    try {
      if (user) {
        user = await this.youtubeService.getYoutubeStats(user._id);
      }
    } catch (error) {
      console.error('Error fetching YouTube stats during auth:', error);
    }
    
    return user!;
  }

  generateJwt(user: User): string {
    const payload = { sub: user._id, email: user.email };
    return this.jwtService.sign(payload);
  }

  async registerLocal(body: any): Promise<{ token: string; user: User }> {
    const { email, password, displayName } = body;
    if (!email || !password) throw new BadRequestException('Email and password are required');
    
    let user = await this.userModel.findOneBy({ email });
    if (user) throw new BadRequestException('Email is already registered');

    const hashedPassword = await bcrypt.hash(password, 10);
    user = this.userModel.create({
      email,
      password: hashedPassword,
      displayName: displayName || email.split('@')[0]
    });
    await this.userModel.save(user);

    const token = this.generateJwt(user);
    return { token, user: await this.findUserById(user._id) as User };
  }

  async loginLocal(body: any): Promise<{ token: string; user: User }> {
    const { email, password } = body;
    if (!email || !password) throw new BadRequestException('Email and password are required');

    const user = await this.userModel.findOneBy({ email });
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateJwt(user);
    return { token, user: await this.findUserById(user._id) as User };
  }

  async findUserById(id: string): Promise<User | null> {
    return this.userModel.findOne({ where: { _id: id }, relations: ['socialMedia'] });
  }

  async connectInstagram(id: string, handle: string): Promise<User | null> {
    const user = await this.findUserById(id);
    if (!user) return null;

    let instagram = await this.socialMediaModel.findOneBy({ userId: id, platform: 'instagram' });
    if (!instagram) {
      instagram = this.socialMediaModel.create({ user, userId: id, platform: 'instagram', handle });
    } else {
      instagram.handle = handle;
    }
    await this.socialMediaModel.save(instagram);
    
    return this.findUserById(id);
  }

  async connectX(id: string, handle: string): Promise<User | null> {
    const user = await this.findUserById(id);
    if (!user) return null;

    let xAccount = await this.socialMediaModel.findOneBy({ userId: id, platform: 'x' });
    if (!xAccount) {
      xAccount = this.socialMediaModel.create({ user, userId: id, platform: 'x', handle });
    } else {
      xAccount.handle = handle;
    }
    await this.socialMediaModel.save(xAccount);
    
    return this.findUserById(id);
  }
}
