import { NotFoundException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { buildProveedorPersonaFisica } from '../../test/proveedor.fixtures';
import { GetProveedorQuery } from '../get-proveedor.query';
import { GetProveedor } from './get-proveedor';

describe('GetProveedor', () => {
  let useCase: GetProveedor;
  let repository: jest.Mocked<Repository<Proveedor>>;
  let i18n: jest.Mocked<I18nService>;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
    } as unknown as jest.Mocked<Repository<Proveedor>>;

    i18n = { t: jest.fn().mockReturnValue('mensaje traducido') } as unknown as jest.Mocked<I18nService>;

    useCase = new GetProveedor(repository, i18n);
  });

  it('regresa el proveedor cuando existe', async () => {
    const proveedor = buildProveedorPersonaFisica();
    repository.findOne.mockResolvedValue(proveedor);

    const result = await useCase.execute(new GetProveedorQuery(proveedor.id));

    expect(repository.findOne).toHaveBeenCalledWith({ where: { id: proveedor.id } });
    expect(result).toBe(proveedor);
  });

  it('lanza NotFoundException si el proveedor no existe', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(useCase.execute(new GetProveedorQuery('id-inexistente'))).rejects.toBeInstanceOf(NotFoundException);
  });
});
