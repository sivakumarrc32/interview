/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get<string>('ACCESS_SECRET')!,
      ignoreExpiration: false,
    });
  }

  async validate(payload: any) {
    try {
      const user = await this.authService.validateUser(payload.userId);
      if (!user) {
        throw new UnauthorizedException('Invalid token');
      }
      return user;
    } catch (e) {
      console.log(e);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
