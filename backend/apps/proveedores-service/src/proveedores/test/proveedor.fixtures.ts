import { TipoPersona } from '@app/shared';
import { CreateProveedorDto } from '@app/shared';

import { Proveedor } from '../entities/proveedor.entity';

export function buildProveedorPersonaFisica(overrides: Partial<Proveedor> = {}): Proveedor {
  const proveedor = new Proveedor();

  proveedor.id = 'b6f0c6f0-1111-4a1a-8a1a-000000000001';
  proveedor.tipoPersona = TipoPersona.FISICA;
  proveedor.nombreOrazonSocial = 'Juan Pérez';
  proveedor.rfc = 'PEPJ800101AB1';
  proveedor.email = 'juan.perez@example.com';
  proveedor.telefono = '5551234567';

  return Object.assign(proveedor, overrides);
}

export function buildProveedorPersonaMoral(overrides: Partial<Proveedor> = {}): Proveedor {
  const proveedor = new Proveedor();

  proveedor.id = 'b6f0c6f0-2222-4a1a-8a1a-000000000002';
  proveedor.tipoPersona = TipoPersona.MORAL;
  proveedor.nombreOrazonSocial = 'Acme SA de CV';
  proveedor.rfc = 'ACM800101AB1';
  proveedor.representanteLegal = 'María López';
  proveedor.email = 'contacto@acme.com';
  proveedor.telefono = '5557654321';

  return Object.assign(proveedor, overrides);
}

export function buildCreateProveedorDtoPersonaFisica(overrides: Partial<CreateProveedorDto> = {}): CreateProveedorDto {
  const dto = new CreateProveedorDto();

  dto.tipoPersona = TipoPersona.FISICA;
  dto.nombreOrazonSocial = 'Juan Pérez';
  dto.rfc = 'PEPJ800101AB1';
  dto.email = 'juan.perez@example.com';
  dto.telefono = '5551234567';

  return Object.assign(dto, overrides);
}

export function buildCreateProveedorDtoPersonaMoral(overrides: Partial<CreateProveedorDto> = {}): CreateProveedorDto {
  const dto = new CreateProveedorDto();

  dto.tipoPersona = TipoPersona.MORAL;
  dto.nombreOrazonSocial = 'Acme SA de CV';
  dto.rfc = 'ACM800101AB1';
  dto.representanteLegal = 'María López';
  dto.email = 'contacto@acme.com';
  dto.telefono = '5557654321';

  return Object.assign(dto, overrides);
}
