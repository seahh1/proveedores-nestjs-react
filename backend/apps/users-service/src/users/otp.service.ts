import * as crypto from 'crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';

import { User } from './entities/user.entity';

@Injectable()
export class OtpService {
  constructor(
    private readonly config: ConfigService,
    private readonly i18n: I18nService,
  ) {}

  async generate(user: User): Promise<string> {
    const length = Number(this.config.get('OTP_LENGTH') ?? 6);
    const expiresInMinutes = Number(this.config.get('OTP_EXPIRES_IN_MINUTES') ?? 5);

    const max = 10 ** length;
    const code = crypto.randomInt(0, max).toString().padStart(length, '0');

    user.otpCodeHash = await bcrypt.hash(code, 10);
    user.otpExpiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
    user.otpAttempts = 0;

    return code;
  }

  async validate(user: User, code: string): Promise<void> {
    const masterCode = this.config.get<string>('OTP_MASTER_CODE');

    if (masterCode && code === masterCode) {
      this.clear(user);
      return;
    }

    const maxAttempts = Number(this.config.get('OTP_MAX_ATTEMPTS') ?? 3);

    if (!user.otpCodeHash || !user.otpExpiresAt) {
      throw new BadRequestException(this.i18n.t('auth.OTP_INVALID'));
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      this.clear(user);
      throw new BadRequestException(this.i18n.t('auth.OTP_EXPIRED'));
    }

    if (user.otpAttempts >= maxAttempts) {
      this.clear(user);
      throw new BadRequestException(this.i18n.t('auth.OTP_MAX_ATTEMPTS'));
    }

    const isValid = await bcrypt.compare(code, user.otpCodeHash);
    if (!isValid) {
      user.otpAttempts += 1;
      throw new BadRequestException(this.i18n.t('auth.OTP_INVALID'));
    }

    this.clear(user);
  }

  private clear(user: User): void {
    user.otpCodeHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;
  }
}
