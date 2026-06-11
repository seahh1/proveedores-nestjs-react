import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';

import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersSeedService implements OnModuleInit {
  private readonly logger = new Logger(UsersSeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly i18n: I18nService,
  ) {}

  async onModuleInit() {
    await this.seedUser('admin', 'admin123', UserRole.ADMIN);
    await this.seedUser('ejecutivo', 'ejecutivo123', UserRole.EJECUTIVO);
  }

  private async seedUser(username: string, password: string, role: UserRole) {
    const exist = await this.usersRepository.findOne({ where: { username } });

    if (exist) {
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.usersRepository.save(
      this.usersRepository.create({ username, password: hashedPassword, role }),
    );

    this.logger.log(this.i18n.t('users.USER_SEEDED', { args: { username, role } }));
  }
}
