export enum TipoPersona {
  FISICA = 'fisica',
  MORAL = 'moral',
}

export interface Proveedor {
  id: string;
  tipoPersona: TipoPersona;
  nombreOrazonSocial: string;
  rfc: string;
  representanteLegal?: string;
  email: string;
  telefono: string;
  createdAt: string;
  updatedAt: string;
}

export type ProveedorFormValues = Omit<Proveedor, 'id' | 'createdAt' | 'updatedAt'>;
