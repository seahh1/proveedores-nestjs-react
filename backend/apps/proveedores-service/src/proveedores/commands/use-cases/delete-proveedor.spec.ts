import { NotFoundException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { buildProveedorPersonaFisica } from '../../test/proveedor.fixtures';
import { DeleteProveedorCommand } from '../delete-proveedor.command';
import { DeleteProveedor } from './delete-proveedor';

describe('DeleteProveedor', () => {
  let useCase: DeleteProveedor;
  let repository: jest.Mocked<Repository<Proveedor>>;
  let i18n: jest.Mocked<I18nService>;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<Repository<Proveedor>>;

    i18n = { t: jest.fn().mockReturnValue('mensaje traducido') } as unknown as jest.Mocked<I18nService>;

    useCase = new DeleteProveedor(repository, i18n);
  });

  it('elimina el proveedor cuando existe', async () => {
    const proveedor = buildProveedorPersonaFisica();
    repository.findOne.mockResolvedValue(proveedor);

    await useCase.execute(new DeleteProveedorCommand(proveedor.id));

    expect(repository.remove).toHaveBeenCalledWith(proveedor);
  });

  it('lanza NotFoundException si el proveedor no existe', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(useCase.execute(new DeleteProveedorCommand('id-inexistente'))).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.remove).not.toHaveBeenCalled();
  });
});
