import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';
import { UserRole } from '@app/shared';

import { User } from './entities/user.entity';

@Injectable()
export class UsersSeedService implements OnModuleInit {
  private readonly logger = new Logger(UsersSeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly config: ConfigService,
    private readonly i18n: I18nService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedUser(
      this.config.get<string>('SEED_ADMIN_USERNAME') ?? 'admin',
      this.config.get<string>('SEED_ADMIN_PASSWORD') ?? 'admin123',
      this.config.get<string>('SEED_ADMIN_EMAIL') ?? 'admin@example.com',
      UserRole.ADMIN,
    );

    await this.seedUser(
      this.config.get<string>('SEED_EJECUTIVO_USERNAME') ?? 'ejecutivo',
      this.config.get<string>('SEED_EJECUTIVO_PASSWORD') ?? 'ejecutivo123',
      this.config.get<string>('SEED_EJECUTIVO_EMAIL') ?? 'ejecutivo@example.com',
      UserRole.EJECUTIVO,
    );
  }

  private async seedUser(username: string, password: string, email: string, role: UserRole): Promise<void> {
    const existente = await this.usersRepository.findOne({ where: { username } });
    if (existente) {
      return;
    }

    const user = this.usersRepository.create({
      username,
      password: await bcrypt.hash(password, 10),
      email,
      role,
      otpCodeHash: null,
      otpExpiresAt: null,
      otpAttempts: 0,
    });

    await this.usersRepository.save(user);

    this.logger.log(this.i18n.t('users.USER_SEEDED', { args: { username, role } }));
  }
}
