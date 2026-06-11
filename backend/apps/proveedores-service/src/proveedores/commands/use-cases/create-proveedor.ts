import { ConflictException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { ProveedorValidationFactory } from '../../strategies/proveedor-validation.factory';
import { CreateProveedorCommand } from '../create-proveedor.command';

@CommandHandler(CreateProveedorCommand)
export class CreateProveedor implements ICommandHandler<CreateProveedorCommand> {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedoresRepository: Repository<Proveedor>,
    private readonly validationFactory: ProveedorValidationFactory,
    private readonly i18n: I18nService,
  ) {}

  async execute(command: CreateProveedorCommand): Promise<Proveedor> {
    const { dto } = command;

    this.validationFactory.getStrategy(dto.tipoPersona).validate(dto);

    const existente = await this.proveedoresRepository.findOne({ where: { rfc: dto.rfc } });
    if (existente) {
      throw new ConflictException(this.i18n.t('proveedores.RFC_ALREADY_EXISTS'));
    }

    const proveedor = this.proveedoresRepository.create(dto);
    return this.proveedoresRepository.save(proveedor);
  }
}
