import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { Proveedor } from './entities/proveedor.entity';
import { ProveedoresController } from './proveedores.controller';

import { CreateProveedor } from './commands/use-cases/create-proveedor';
import { UpdateProveedor } from './commands/use-cases/update-proveedor';
import { DeleteProveedor } from './commands/use-cases/delete-proveedor';
import { GetProveedores } from './queries/use-cases/get-proveedores';
import { GetProveedor } from './queries/use-cases/get-proveedor';

import { ProveedorValidationFactory } from './strategies/proveedor-validation.factory';
import { PersonaFisicaStrategy } from './strategies/persona-fisica.strategy';
import { PersonaMoralStrategy } from './strategies/persona-moral.strategy';

const commands = [CreateProveedor, UpdateProveedor, DeleteProveedor];
const queries = [GetProveedores, GetProveedor];

@Module({
  imports: [TypeOrmModule.forFeature([Proveedor]), CqrsModule, AuthModule],
  controllers: [ProveedoresController],
  providers: [
    ...commands,
    ...queries,
    ProveedorValidationFactory,
    PersonaFisicaStrategy,
    PersonaMoralStrategy,
  ],
})
export class ProveedoresModule {}
