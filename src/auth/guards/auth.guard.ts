// auth.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers['authorization'];
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing');
    }

    // Expect header: "Bearer <token>"
    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Token missing');
    }

    try {
      // ✅ Verify token
      await this.jwtService.verifyAsync(token, { ignoreExpiration: true });
      //   const user = await this.authService.validateUser(payload.sub);
      const tokenEntity = await this.authService.validateToken(token);

      //   console.log(user.id, 'user');
      if (!tokenEntity) {
        throw new UnauthorizedException('Invalid token');
      }

      request.user = tokenEntity.user; // attach decoded payload to request
      return true;
    } catch (err) {
      // token invalid OR expired
      throw new UnauthorizedException(err.message);
    }
  }
}
