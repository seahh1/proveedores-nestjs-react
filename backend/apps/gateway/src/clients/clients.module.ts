import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {
  NOTIFICATIONS_QUEUE,
  PROVEEDORES_QUEUE,
  TOKEN_QUEUE,
  USERS_QUEUE,
} from '@app/shared';

import {
  NOTIFICATIONS_SERVICE_CLIENT,
  PROVEEDORES_SERVICE_CLIENT,
  TOKEN_SERVICE_CLIENT,
  USERS_SERVICE_CLIENT,
} from './clients.constants';

const registerClient = (name: string, queue: string) => ({
  name,
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    transport: Transport.RMQ as const,
    options: {
      urls: [config.get<string>('RABBITMQ_URL') ?? 'amqp://localhost:5672'],
      queue,
      queueOptions: { durable: true },
    },
  }),
});

@Module({
  imports: [
    ClientsModule.registerAsync([
      registerClient(TOKEN_SERVICE_CLIENT, TOKEN_QUEUE),
      registerClient(USERS_SERVICE_CLIENT, USERS_QUEUE),
      registerClient(PROVEEDORES_SERVICE_CLIENT, PROVEEDORES_QUEUE),
      registerClient(NOTIFICATIONS_SERVICE_CLIENT, NOTIFICATIONS_QUEUE),
    ]),
  ],
  exports: [ClientsModule],
})
export class GatewayClientsModule {}
