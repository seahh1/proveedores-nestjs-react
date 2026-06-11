import { Controller, HttpException, HttpStatus } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { MessagePattern } from '@nestjs/microservices';
import {
  CreateProveedorDto,
  ProveedoresPatterns,
  ServiceResult,
  UpdateProveedorDto,
  serviceError,
  serviceSuccess,
} from '@app/shared';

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
  ) {}

  @MessagePattern(ProveedoresPatterns.FIND_ALL)
  async findAll(): Promise<ServiceResult<unknown>> {
    return this.runOperation(() => this.queryBus.execute(new GetProveedoresQuery()));
  }

  @MessagePattern(ProveedoresPatterns.FIND_ONE)
  async findOne(payload: { id: string }): Promise<ServiceResult<unknown>> {
    return this.runOperation(() => this.queryBus.execute(new GetProveedorQuery(payload.id)));
  }

  @MessagePattern(ProveedoresPatterns.CREATE)
  async create(payload: { dto: CreateProveedorDto }): Promise<ServiceResult<unknown>> {
    return this.runOperation(() => this.commandBus.execute(new CreateProveedorCommand(payload.dto)));
  }

  @MessagePattern(ProveedoresPatterns.UPDATE)
  async update(payload: { id: string; dto: UpdateProveedorDto }): Promise<ServiceResult<unknown>> {
    return this.runOperation(() => this.commandBus.execute(new UpdateProveedorCommand(payload.id, payload.dto)));
  }

  @MessagePattern(ProveedoresPatterns.DELETE)
  async remove(payload: { id: string }): Promise<ServiceResult<unknown>> {
    return this.runOperation(() => this.commandBus.execute(new DeleteProveedorCommand(payload.id)));
  }

  private async runOperation<T>(operation: () => Promise<T>): Promise<ServiceResult<T>> {
    try {
      const data = await operation();
      return serviceSuccess(data);
    } catch (error) {
      if (error instanceof HttpException) {
        const status = error.getStatus();
        const response = error.getResponse();

        if (typeof response === 'string') {
          return serviceError(String(status), response);
        }

        const message = (response as { message?: string }).message ?? error.message;
        return serviceError(String(status), message);
      }

      return serviceError(String(HttpStatus.INTERNAL_SERVER_ERROR), 'Internal server error');
    }
  }
}
