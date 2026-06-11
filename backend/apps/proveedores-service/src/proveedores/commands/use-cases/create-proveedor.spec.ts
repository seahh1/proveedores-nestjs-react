import { ConflictException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { ProveedorValidationFactory } from '../../strategies/proveedor-validation.factory';
import { buildCreateProveedorDtoPersonaFisica, buildProveedorPersonaFisica } from '../../test/proveedor.fixtures';
import { CreateProveedorCommand } from '../create-proveedor.command';
import { CreateProveedor } from './create-proveedor';

describe('CreateProveedor', () => {
  let useCase: CreateProveedor;
  let repository: jest.Mocked<Repository<Proveedor>>;
  let validationFactory: jest.Mocked<ProveedorValidationFactory>;
  let i18n: jest.Mocked<I18nService>;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<Proveedor>>;

    validationFactory = {
      getStrategy: jest.fn().mockReturnValue({ validate: jest.fn() }),
    } as unknown as jest.Mocked<ProveedorValidationFactory>;

    i18n = { t: jest.fn().mockReturnValue('mensaje traducido') } as unknown as jest.Mocked<I18nService>;

    useCase = new CreateProveedor(repository, validationFactory, i18n);
  });

  it('valida el dto con la strategy correspondiente al tipo de persona', async () => {
    const dto = buildCreateProveedorDtoPersonaFisica();
    const proveedor = buildProveedorPersonaFisica();

    repository.findOne.mockResolvedValue(null);
    repository.create.mockReturnValue(proveedor);
    repository.save.mockResolvedValue(proveedor);

    await useCase.execute(new CreateProveedorCommand(dto));

    expect(validationFactory.getStrategy).toHaveBeenCalledWith(dto.tipoPersona);
  });

  it('crea y guarda el proveedor cuando el rfc no existe', async () => {
    const dto = buildCreateProveedorDtoPersonaFisica();
    const proveedor = buildProveedorPersonaFisica();

    repository.findOne.mockResolvedValue(null);
    repository.create.mockReturnValue(proveedor);
    repository.save.mockResolvedValue(proveedor);

    const result = await useCase.execute(new CreateProveedorCommand(dto));

    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledWith(proveedor);
    expect(result).toBe(proveedor);
  });

  it('lanza ConflictException si el rfc ya existe', async () => {
    const dto = buildCreateProveedorDtoPersonaFisica();
    repository.findOne.mockResolvedValue(buildProveedorPersonaFisica());

    await expect(useCase.execute(new CreateProveedorCommand(dto))).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });
});
