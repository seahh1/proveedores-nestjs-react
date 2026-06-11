import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { GetProveedoresQuery } from '../get-proveedores.query';

@QueryHandler(GetProveedoresQuery)
export class GetProveedores implements IQueryHandler<GetProveedoresQuery> {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedoresRepository: Repository<Proveedor>,
  ) {}

  async execute(): Promise<Proveedor[]> {
    return this.proveedoresRepository.find();
  }
}
