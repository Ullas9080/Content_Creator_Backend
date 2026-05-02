import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  /** Step 1 — Redirect user to Google consent screen */
  @Get('auth/google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Guard redirects automatically
  }

  /** Step 2 — Google calls back here with the profile */
  @Get('oauth2callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: any, @Res() res: any) {
    const user = await this.authService.findOrCreateUser(req.user);
    const token = this.authService.generateJwt(user);

    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
    // Redirect back to frontend with the JWT in query param (client stores it)
    res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  }
}
