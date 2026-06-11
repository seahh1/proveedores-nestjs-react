import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity';
import { OtpService } from './otp.service';
import { UsersController } from './users.controller';
import { UsersSeedService } from './users-seed.service';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService, OtpService, UsersSeedService],
})
export class UsersModule {}
