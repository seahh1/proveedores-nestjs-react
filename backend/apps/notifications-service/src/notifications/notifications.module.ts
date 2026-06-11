import { Module } from '@nestjs/common';

import { MailerService } from './mailer.service';
import { NotificationsController } from './notifications.controller';

@Module({
  controllers: [NotificationsController],
  providers: [MailerService],
})
export class NotificationsModule {}
