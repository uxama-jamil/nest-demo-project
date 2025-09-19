import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const geteDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  // console.log('DB Config ->', {
  //   host: configService.get('DB_HOST'),
  //   port: +configService.get('DB_PORT'),
  //   user: configService.get('DB_USERNAME'),
  //   pass: configService.get('DB_PASSWORD'),
  //   db: configService.get('DB_NAME'),
  // });
  return {
    type: 'postgres',
    host: configService.get('DB_HOST', 'localhost'),
    port: +configService.get('DB_PORT', 5432),
    username: configService.get('DB_USERNAME', 'usama'),
    password: configService.get('DB_PASSWORD', 'usama'),
    database: configService.get('DB_NAME', 'mydatabase'),
    entities: [__dirname + '/../**/*.entity.{js,ts}'],
    synchronize: true,
  };
};
