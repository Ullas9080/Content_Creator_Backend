import { Injectable } from '@nestjs/common';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '../schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userModel: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async findOrCreateUser(profile: {
    googleId: string;
    email: string;
    displayName: string;
    photo: string;
    accessToken: string;
    refreshToken: string;
  }): Promise<User> {
    let user = await this.userModel.findOneBy({ googleId: profile.googleId });
    if (!user) {
      user = await this.userModel.save(this.userModel.create(profile));
    } else {
      user.accessToken = profile.accessToken;
      if (profile.refreshToken) user.refreshToken = profile.refreshToken;
      await this.userModel.save(user);
    }
    return user;
  }

  generateJwt(user: User): string {
    const payload = { sub: user._id, email: user.email };
    return this.jwtService.sign(payload);
  }
}
