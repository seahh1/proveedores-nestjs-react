import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { CreateProveedorDto, ProveedoresPatterns, ServiceResult, UpdateProveedorDto } from '@app/shared';

import { PROVEEDORES_SERVICE_CLIENT } from '../clients/clients.constants';
import { unwrapResult } from '../common/unwrap-result';

@Injectable()
export class ProveedoresService {
  constructor(@Inject(PROVEEDORES_SERVICE_CLIENT) private readonly proveedoresClient: ClientProxy) {}

  async findAll(): Promise<unknown> {
    const result = await firstValueFrom<ServiceResult<unknown>>(
      this.proveedoresClient.send(ProveedoresPatterns.FIND_ALL, {}),
    );
    return unwrapResult(result);
  }

  async findOne(id: string): Promise<unknown> {
    const result = await firstValueFrom<ServiceResult<unknown>>(
      this.proveedoresClient.send(ProveedoresPatterns.FIND_ONE, { id }),
    );
    return unwrapResult(result);
  }

  async create(dto: CreateProveedorDto): Promise<unknown> {
    const result = await firstValueFrom<ServiceResult<unknown>>(
      this.proveedoresClient.send(ProveedoresPatterns.CREATE, { dto }),
    );
    return unwrapResult(result);
  }

  async update(id: string, dto: UpdateProveedorDto): Promise<unknown> {
    const result = await firstValueFrom<ServiceResult<unknown>>(
      this.proveedoresClient.send(ProveedoresPatterns.UPDATE, { id, dto }),
    );
    return unwrapResult(result);
  }

  async remove(id: string): Promise<unknown> {
    const result = await firstValueFrom<ServiceResult<unknown>>(
      this.proveedoresClient.send(ProveedoresPatterns.DELETE, { id }),
    );
    return unwrapResult(result);
  }
}
