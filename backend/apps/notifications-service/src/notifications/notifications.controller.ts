import { Controller, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventPattern } from '@nestjs/microservices';
import { I18nService } from 'nestjs-i18n';
import { NotificationChannel, NotificationsPatterns } from '@app/shared';
import type { SendOtpEmailPayload } from '@app/shared';

import { MailerService } from './mailer.service';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly i18n: I18nService,
    private readonly config: ConfigService,
  ) {}

  @EventPattern(NotificationsPatterns.SEND_OTP_EMAIL)
  async sendOtpEmail(payload: SendOtpEmailPayload): Promise<void> {
    if (payload.channel !== NotificationChannel.EMAIL) {
      this.logger.warn(`Canal de notificación "${payload.channel}" no implementado`);
      return;
    }

    const minutes = this.config.get('OTP_EXPIRES_IN_MINUTES') ?? 5;

    const subject = this.i18n.t('notifications.OTP_EMAIL_SUBJECT');
    const body = this.i18n.t('notifications.OTP_EMAIL_BODY', {
      args: { username: payload.username, code: payload.code, minutes },
    });

    if (this.config.get('NODE_ENV') !== 'pro') {
      this.logger.debug(`OTP para ${payload.username} (${payload.email}): ${payload.code}`);
    }

    await this.mailerService.sendMail(payload.email, subject, body);
  }
}
