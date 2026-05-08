import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get<string>('CLIENT_ID') as string,
      clientSecret: configService.get<string>('CLIENT_SECRET') as string,
      callbackURL:
        (configService.get<string>('GOOGLE_CALLBACK_URL') as string) ||
        'http://localhost:5000/auth/google/callback',
      scope: [
        'email',
        'profile',
        'https://www.googleapis.com/auth/youtube.readonly',
        'https://www.googleapis.com/auth/yt-analytics.readonly',
      ],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { name, emails, photos, id } = profile;
    const user = {
      googleId: id,
      email: emails[0].value,
      displayName: `${name.givenName} ${name.familyName}`,
      photo: photos[0].value,
      accessToken,
      refreshToken,
    };
    done(null, user);
  }
}
