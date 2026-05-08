import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private configService: ConfigService) {
    const cookieExtractor = (req: any): string | null => {
      if (!req?.headers?.cookie) return null;
      const chunks = String(req.headers.cookie).split(';');
      const tokenCookie = chunks.find((c) => c.trim().startsWith('access_token='));
      if (!tokenCookie) return null;
      return decodeURIComponent(tokenCookie.split('=').slice(1).join('='));
    };

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        cookieExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'fanovix_secret',
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email };
  }
}
