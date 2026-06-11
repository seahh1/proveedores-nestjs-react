import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern } from '@nestjs/microservices';
import { I18nService } from 'nestjs-i18n';
import { CreateProveedorDto, ProveedoresPatterns, ServiceResult, UpdateProveedorDto, runOperation } from '@app/shared';

import { CreateProveedorCommand } from './commands/create-proveedor.command';
import { DeleteProveedorCommand } from './commands/delete-proveedor.command';
import { UpdateProveedorCommand } from './commands/update-proveedor.command';
import { GetProveedorQuery } from './queries/get-proveedor.query';
import { GetProveedoresQuery } from './queries/get-proveedores.query';

@Controller()
export class ProveedoresController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly i18n: I18nService,
  ) {}

  @MessagePattern(ProveedoresPatterns.FIND_ALL)
  async findAll(): Promise<ServiceResult<unknown>> {
    return runOperation(() => this.queryBus.execute(new GetProveedoresQuery()), this.i18n);
  }

  @MessagePattern(ProveedoresPatterns.FIND_ONE)
  async findOne(payload: { id: string }): Promise<ServiceResult<unknown>> {
    return runOperation(() => this.queryBus.execute(new GetProveedorQuery(payload.id)), this.i18n);
  }

  @MessagePattern(ProveedoresPatterns.CREATE)
  async create(payload: { dto: CreateProveedorDto }): Promise<ServiceResult<unknown>> {
    return runOperation(() => this.commandBus.execute(new CreateProveedorCommand(payload.dto)), this.i18n);
  }

  @MessagePattern(ProveedoresPatterns.UPDATE)
  async update(payload: { id: string; dto: UpdateProveedorDto }): Promise<ServiceResult<unknown>> {
    return runOperation(() => this.commandBus.execute(new UpdateProveedorCommand(payload.id, payload.dto)), this.i18n);
  }

  @MessagePattern(ProveedoresPatterns.DELETE)
  async remove(payload: { id: string }): Promise<ServiceResult<unknown>> {
    return runOperation(() => this.commandBus.execute(new DeleteProveedorCommand(payload.id)), this.i18n);
  }
}
