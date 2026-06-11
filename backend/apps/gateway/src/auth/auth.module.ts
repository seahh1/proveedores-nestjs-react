import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { GatewayClientsModule } from '../clients/clients.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [GatewayClientsModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
