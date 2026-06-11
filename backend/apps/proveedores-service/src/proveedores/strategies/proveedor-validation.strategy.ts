export interface ProveedorValidationData {
  nombreOrazonSocial: string;
  rfc: string;
  representanteLegal?: string;
}

export interface ProveedorValidationStrategy {
  validate(data: ProveedorValidationData): void;
}
