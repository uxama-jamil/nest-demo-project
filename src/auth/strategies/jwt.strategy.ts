// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import { ConfigService } from '@nestjs/config';
// import { AuthService } from '../auth.service';
// import { Request } from 'express';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy) {
//   constructor(
//     private configService: ConfigService,
//     private authService: AuthService,
//   ) {
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: configService.get('JWT_SECRET') as string,
//       passReqToCallback: true,
//     });
//   }

//   async validate(payload: any, req) {
//     const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
//     console.log(token, 'token');
//     if (!token) {
//       throw new UnauthorizedException('No token provided');
//     }
//     const user = await this.authService.validateUser(
//       payload.sub,
//       token ? token : '',
//     );
//     // const user = await this.authService.validateUser(payload.sub);
//     if (!user) {
//       throw new UnauthorizedException();
//     }
//     return user;
//   }
// }
