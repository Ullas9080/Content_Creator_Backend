import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  constructor(private readonly jwtService: JwtService) {
    super();
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const token = req.query.token;
    let state: string | undefined;
    if (token) {
      try {
        const decoded = this.jwtService.verify(token);
        if (decoded?.sub) {
          state = this.jwtService.sign(
            { sub: decoded.sub, purpose: 'oauth-connect' },
            { expiresIn: '10m' },
          );
        }
      } catch (error) {
        state = undefined;
      }
    }
    return {
      accessType: 'offline',
      prompt: 'consent',
      state,
    };
  }
}
