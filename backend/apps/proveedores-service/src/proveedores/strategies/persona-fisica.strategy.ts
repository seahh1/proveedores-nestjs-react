import { Injectable, BadRequestException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { ProveedorValidationData, ProveedorValidationStrategy } from './proveedor-validation.strategy';

const RFC_FISICA_REGEX = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;

@Injectable()
export class PersonaFisicaStrategy implements ProveedorValidationStrategy {
  constructor(private readonly i18n: I18nService) {}

  validate(data: ProveedorValidationData): void {
    if (data.representanteLegal) {
      throw new BadRequestException(this.i18n.t('proveedores.REPRESENTANTE_LEGAL_NOT_ALLOWED'));
    }

    if (!RFC_FISICA_REGEX.test(data.rfc)) {
      throw new BadRequestException(this.i18n.t('proveedores.RFC_FISICA_INVALID'));
    }
  }
}
