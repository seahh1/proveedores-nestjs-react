import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CreateProveedor } from './commands/use-cases/create-proveedor';
import { DeleteProveedor } from './commands/use-cases/delete-proveedor';
import { UpdateProveedor } from './commands/use-cases/update-proveedor';
import { Proveedor } from './entities/proveedor.entity';
import { ProveedoresController } from './proveedores.controller';
import { GetProveedor } from './queries/use-cases/get-proveedor';
import { GetProveedores } from './queries/use-cases/get-proveedores';
import { PersonaFisicaStrategy } from './strategies/persona-fisica.strategy';
import { PersonaMoralStrategy } from './strategies/persona-moral.strategy';
import { ProveedorValidationFactory } from './strategies/proveedor-validation.factory';

const commands = [CreateProveedor, UpdateProveedor, DeleteProveedor];
const queries = [GetProveedores, GetProveedor];

@Module({
  imports: [TypeOrmModule.forFeature([Proveedor]), CqrsModule],
  controllers: [ProveedoresController],
  providers: [...commands, ...queries, ProveedorValidationFactory, PersonaFisicaStrategy, PersonaMoralStrategy],
})
export class ProveedoresModule {}
