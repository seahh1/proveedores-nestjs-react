import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from '@app/shared';

import { GatewayClientsModule } from '../clients/clients.module';
import { ProveedoresController } from './proveedores.controller';
import { ProveedoresService } from './proveedores.service';

@Module({
  imports: [GatewayClientsModule, PassportModule],
  controllers: [ProveedoresController],
  providers: [ProveedoresService, JwtStrategy],
})
export class ProveedoresModule {}
