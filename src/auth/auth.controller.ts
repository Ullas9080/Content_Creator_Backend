import { Controller, Get, Post, Body, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GoogleAuthGuard } from './google-auth.guard';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ConnectHandleDto, LoginDto, RegisterDto } from './dto/auth.dto';

@Controller()
export class AuthController {
  private setAuthCookie(res: any, token: string) {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  constructor(
    private authService: AuthService,
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  /** Step 1 — Redirect user to Google consent screen */
  @Get('auth/google')
  @UseGuards(GoogleAuthGuard)
  async googleAuth() {
    // Guard redirects automatically
  }

  /** Step 2 — Google calls back here with the profile */
  @Get('oauth2callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallback(@Req() req: any, @Res() res: any) {
    const state = req.query.state;
    let currentUserId: string | undefined;
    
    if (state) {
      try {
        const decoded = this.jwtService.verify(state);
        if (decoded?.purpose === 'oauth-connect' && decoded?.sub) {
          currentUserId = decoded.sub;
        }
      } catch (e) {
        console.error('Invalid OAuth state token:', e.message);
      }
    }

    const user = await this.authService.findOrCreateUser(req.user, currentUserId);
    const token = this.authService.generateJwt(user);
    this.setAuthCookie(res, token);

    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    // Keep query token for frontend hydration compatibility while also setting httpOnly cookie.
    res.redirect(`${frontendUrl}/auth/callback?token=${encodeURIComponent(token)}`);
  }

  @Get('auth/google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallbackAlias(@Req() req: any, @Res() res: any) {
    return this.googleCallback(req, res);
  }

  @Post('auth/register')
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) res: any) {
    const result = await this.authService.registerLocal(body);
    this.setAuthCookie(res, result.token);
    return { token: result.token, user: this.flattenUser(result.user) };
  }

  @Post('auth/login')
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) res: any) {
    const result = await this.authService.loginLocal(body);
    this.setAuthCookie(res, result.token);
    return { token: result.token, user: this.flattenUser(result.user) };
  }

  private flattenUser(user: any) {
    if (!user) return null;
    const flat: any = {
      _id: user._id,
      email: user.email,
      displayName: user.displayName,
      photo: user.photo,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
    if (user.socialMedia) {
      for (const sm of user.socialMedia) {
        if (sm.platform === 'youtube') {
          flat.youtubeChannelId = sm.youtubeChannelId || sm.platformId;
          flat.youtubeChannelName = sm.displayName;
          flat.subscriberCount = sm.subscriberCount;
          flat.viewCount = sm.viewCount;
          flat.videoCount = sm.videoCount;
        } else if (sm.platform === 'instagram') {
          flat.instagramHandle = sm.handle;
        } else if (sm.platform === 'x') {
          flat.xHandle = sm.handle;
        }
      }
    }
    return flat;
  }

  @Get('auth/me')
  @UseGuards(AuthGuard('jwt'))
  async getMe(@Req() req: any) {
    const user = await this.authService.findUserById(req.user.userId);
    return this.flattenUser(user);
  }

  @Post('auth/connect/instagram')
  @UseGuards(AuthGuard('jwt'))
  async connectInstagram(@Req() req: any, @Body() body: ConnectHandleDto) {
    const user = await this.authService.connectInstagram(req.user.userId, body.handle);
    return this.flattenUser(user);
  }

  @Post('auth/connect/x')
  @UseGuards(AuthGuard('jwt'))
  async connectX(@Req() req: any, @Body() body: ConnectHandleDto) {
    const user = await this.authService.connectX(req.user.userId, body.handle);
    return this.flattenUser(user);
  }

  @Post('auth/logout')
  async logout(@Res({ passthrough: true }) res: any) {
    res.clearCookie('access_token', { path: '/' });
    return { success: true };
  }
}
