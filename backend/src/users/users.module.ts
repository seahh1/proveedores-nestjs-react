import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './entities/user.entity';
import { UsersSeedService } from './users-seed.service';

@Module({
    imports: [TypeOrmModule.forFeature([User])],
    providers: [UsersSeedService],
    exports: [TypeOrmModule],
})
export class UsersModule {}
