import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';
import { Token } from './entities/token.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    @InjectRepository(Token)
    private tokenRepository: Repository<Token>,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<Partial<AuthResponseDto>> {
    const { email, firstName, lastName, password } = registerDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = this.userRepository.create({
      email,
      firstName,
      lastName,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(newUser);

    return {
      user: {
        id: savedUser.id,
        email: savedUser.email,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const expiresIn = this.configService.get('JWT_EXPIRES_IN');

    // Generate JWT token
    const payload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload, { expiresIn });
    const token = this.tokenRepository.create({
      token: access_token,
      user: user,
      expiresAt: new Date(Date.now() + this.parseExpiryToMs(expiresIn)),
    });
    await this.tokenRepository.save(token);
    return {
      access_token: token.token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async validateUser(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }

  async validateToken(tk: string): Promise<Token> {
    const token = await this.tokenRepository.findOne({ where: { token: tk } });
    if (!token) {
      throw new UnauthorizedException('Token not found or invalid');
    }
    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException('Token expired');
    }
    return token;
  }

  async getTokens(): Promise<Token[]> {
    const tokens = await this.tokenRepository.find();
    return tokens;
  }

  parseExpiryToMs(expiry: string | number): number {
    if (typeof expiry === 'number') {
      return expiry * 1000; // already in seconds
    }

    const unit = expiry.slice(-1).toLowerCase();
    const value = parseInt(expiry.slice(0, -1), 10);

    if (isNaN(value)) {
      throw new Error(`Invalid expiry format: ${expiry}`);
    }

    switch (unit) {
      case 's': // seconds
        return value * 1000;
      case 'm': // minutes
        return value * 60 * 1000;
      case 'h': // hours
        return value * 60 * 60 * 1000;
      case 'd': // days
        return value * 24 * 60 * 60 * 1000;
      default:
        throw new Error(
          `Unsupported expiry unit: ${unit}. Use s, m, h, or d (e.g. "30s", "10m", "1h", "7d").`,
        );
    }
  }
}
