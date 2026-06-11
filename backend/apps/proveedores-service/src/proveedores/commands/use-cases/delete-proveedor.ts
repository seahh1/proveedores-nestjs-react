import { NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { DeleteProveedorCommand } from '../delete-proveedor.command';

@CommandHandler(DeleteProveedorCommand)
export class DeleteProveedor implements ICommandHandler<DeleteProveedorCommand> {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedoresRepository: Repository<Proveedor>,
    private readonly i18n: I18nService,
  ) {}

  async execute(command: DeleteProveedorCommand): Promise<void> {
    const proveedor = await this.proveedoresRepository.findOne({ where: { id: command.id } });
    if (!proveedor) {
      throw new NotFoundException(this.i18n.t('proveedores.NOT_FOUND'));
    }

    await this.proveedoresRepository.remove(proveedor);
  }
}
