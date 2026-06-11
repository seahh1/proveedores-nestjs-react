import { Repository } from 'typeorm';

import { Proveedor } from '../../entities/proveedor.entity';
import { buildProveedorPersonaFisica, buildProveedorPersonaMoral } from '../../test/proveedor.fixtures';
import { GetProveedoresQuery } from '../get-proveedores.query';
import { GetProveedores } from './get-proveedores';

describe('GetProveedores', () => {
  let useCase: GetProveedores;
  let repository: jest.Mocked<Repository<Proveedor>>;

  beforeEach(() => {
    repository = {
      find: jest.fn(),
    } as unknown as jest.Mocked<Repository<Proveedor>>;

    useCase = new GetProveedores(repository);
  });

  it('regresa todos los proveedores', async () => {
    const proveedores = [buildProveedorPersonaFisica(), buildProveedorPersonaMoral()];
    repository.find.mockResolvedValue(proveedores);

    const result = await useCase.execute(new GetProveedoresQuery());

    expect(result).toBe(proveedores);
  });
});
