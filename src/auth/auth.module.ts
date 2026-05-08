import { Module } from '@nestjs/common';
import {  TypeOrmModule  } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleStrategy } from './google.strategy';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../schemas/user.schema';
import { SocialMedia } from '../schemas/social-media.schema';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [
    PassportModule,
    TypeOrmModule.forFeature([User, SocialMedia]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'fanovix_secret',
        signOptions: { expiresIn: '7d' },
      }),
    }),
    AnalyticsModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
