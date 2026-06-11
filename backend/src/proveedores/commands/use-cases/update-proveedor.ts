import { NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { ProveedorValidationFactory } from '../../strategies/proveedor-validation.factory';
import { UpdateProveedorCommand } from '../update-proveedor.command';

@CommandHandler(UpdateProveedorCommand)
export class UpdateProveedor implements ICommandHandler<UpdateProveedorCommand> {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedoresRepository: Repository<Proveedor>,
    private readonly validationFactory: ProveedorValidationFactory,
    private readonly i18n: I18nService,
  ) {}

  async execute(command: UpdateProveedorCommand): Promise<Proveedor> {
    const { id, dto } = command;

    const proveedor = await this.proveedoresRepository.findOne({ where: { id } });
    if (!proveedor) {
      throw new NotFoundException(this.i18n.t('proveedores.NOT_FOUND'));
    }

    const actualizado = this.proveedoresRepository.merge(proveedor, dto);

    this.validationFactory.getStrategy(actualizado.tipoPersona).validate(actualizado);

    return this.proveedoresRepository.save(actualizado);
  }
}
