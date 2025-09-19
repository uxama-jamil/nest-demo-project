import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {
    console.log(
      this.configService.get('DB_USERNAME'),
      this.configService.get('NODE_ENV'),
    );
  }
  getHello(): string {
    return 'Hello World!';
  }
}
