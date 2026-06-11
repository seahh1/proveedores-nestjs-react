import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { GetProveedorQuery } from '../get-proveedor.query';

@QueryHandler(GetProveedorQuery)
export class GetProveedor implements IQueryHandler<GetProveedorQuery> {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedoresRepository: Repository<Proveedor>,
    private readonly i18n: I18nService,
  ) {}

  async execute(query: GetProveedorQuery): Promise<Proveedor> {
    const proveedor = await this.proveedoresRepository.findOne({ where: { id: query.id } });
    if (!proveedor) {
      throw new NotFoundException(this.i18n.t('proveedores.NOT_FOUND'));
    }

    return proveedor;
  }
}
