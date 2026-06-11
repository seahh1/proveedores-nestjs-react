import { Module } from '@nestjs/common';

import { GatewayClientsModule } from '../clients/clients.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [GatewayClientsModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
