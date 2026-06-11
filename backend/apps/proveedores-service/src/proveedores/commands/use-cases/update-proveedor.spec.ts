import { NotFoundException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { ProveedorValidationFactory } from '../../strategies/proveedor-validation.factory';
import { buildProveedorPersonaFisica } from '../../test/proveedor.fixtures';
import { UpdateProveedorCommand } from '../update-proveedor.command';
import { UpdateProveedor } from './update-proveedor';

describe('UpdateProveedor', () => {
  let useCase: UpdateProveedor;
  let repository: jest.Mocked<Repository<Proveedor>>;
  let validationFactory: jest.Mocked<ProveedorValidationFactory>;
  let i18n: jest.Mocked<I18nService>;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      merge: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<Proveedor>>;

    validationFactory = {
      getStrategy: jest.fn().mockReturnValue({ validate: jest.fn() }),
    } as unknown as jest.Mocked<ProveedorValidationFactory>;

    i18n = { t: jest.fn().mockReturnValue('mensaje traducido') } as unknown as jest.Mocked<I18nService>;

    useCase = new UpdateProveedor(repository, validationFactory, i18n);
  });

  it('actualiza el proveedor existente con el dto recibido', async () => {
    const proveedor = buildProveedorPersonaFisica();
    const dto = { telefono: '5559998888' };
    const actualizado = buildProveedorPersonaFisica({ telefono: '5559998888' });

    repository.findOne.mockResolvedValue(proveedor);
    repository.merge.mockReturnValue(actualizado);
    repository.save.mockResolvedValue(actualizado);

    const result = await useCase.execute(new UpdateProveedorCommand(proveedor.id, dto));

    expect(repository.merge).toHaveBeenCalledWith(proveedor, dto);
    expect(validationFactory.getStrategy).toHaveBeenCalledWith(actualizado.tipoPersona);
    expect(repository.save).toHaveBeenCalledWith(actualizado);
    expect(result).toBe(actualizado);
  });

  it('lanza NotFoundException si el proveedor no existe', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(useCase.execute(new UpdateProveedorCommand('id-inexistente', {}))).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });
});
