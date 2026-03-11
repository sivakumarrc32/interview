/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-jwt';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor() {
    super({
      // ✅ FIX: Extract refresh token from cookie (matches how it's SET in controller)
      jwtFromRequest: (req: Request) => {
        return req?.cookies?.refreshToken ?? null;
      },
      secretOrKey: process.env.REFRESH_SECRET!,
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: any) {
    // ✅ FIX: Read refreshToken from cookie, not Authorization header
    // The original code was reading from the Authorization header which is wrong —
    // the refresh token is stored in an httpOnly cookie, not a Bearer header.
    const refreshToken = req?.cookies?.refreshToken;

    return {
      userId: payload.userId,
      refreshToken,
    };
  }
}
