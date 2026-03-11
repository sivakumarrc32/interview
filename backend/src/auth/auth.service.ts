import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dto/signup.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { User } from 'src/database/models/user.model';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  async signup(signupdto: SignupDto) {
    try {
      const existingUser = await this.userModel.findOne({
        email: signupdto.email,
      });
      if (existingUser) {
        throw new ConflictException('User already exists');
      }

      const hashedPassword = await bcrypt.hash(signupdto.password, 10);

      const newUser = await this.userModel.create({
        ...signupdto,
        password: hashedPassword,
      });

      const tokens = await this.generateToken(newUser._id.toString());

      return {
        user: {
          username: newUser.username,
          email: newUser.email,
          _id: newUser._id.toString(),
        },
        ...tokens,
      };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async login(logindto: LoginDto) {
    try {
      const user = await this.userModel.findOne({ email: logindto.email });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const isPasswordValid = await bcrypt.compare(
        logindto.password,
        user.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid password');
      }

      const tokens = await this.generateToken(user._id.toString());
      return {
        user: {
          username: user.username,
          email: user.email,
          _id: user._id.toString(),
        },
        ...tokens,
      };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async generateToken(userId: string) {
    try {
      const accessToken = await this.jwtService.signAsync(
        { userId: userId },
        {
          secret: process.env.ACCESS_SECRET,
          expiresIn: '15m',
        },
      );

      const refreshToken = await this.jwtService.signAsync(
        { userId: userId },
        {
          secret: process.env.REFRESH_SECRET,
          expiresIn: '7d',
        },
      );

      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

      await this.userModel.updateOne(
        { _id: userId },
        { refreshToken: hashedRefreshToken },
      );

      return { accessToken, refreshToken };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async validateUser(userId: string) {
    try {
      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (e) {
      console.log(e);
    }
  }

  async refresh(userId: string, refreshToken: string) {
    try {
      const user = await this.userModel.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const isRefreshTokenValid = await bcrypt.compare(
        refreshToken,
        user.refreshToken,
      );

      if (!isRefreshTokenValid) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateToken(userId);
      return {
        user: {
          username: user.username,
          email: user.email,
          _id: user._id.toString(),
        },
        ...tokens,
      };
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async logout(userId: string) {
    try {
      // Remove refreshToken from database
      // So even if someone has the old cookie value, it won't work anymore
      await this.userModel.updateOne({ _id: userId }, { refreshToken: null });
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
