import { Injectable, BadRequestException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { ProveedorValidationData, ProveedorValidationStrategy } from './proveedor-validation.strategy';

const RFC_MORAL_REGEX = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/;

@Injectable()
export class PersonaMoralStrategy implements ProveedorValidationStrategy {
  constructor(private readonly i18n: I18nService) {}

  validate(data: ProveedorValidationData): void {
    if (!data.representanteLegal) {
      throw new BadRequestException(this.i18n.t('proveedores.REPRESENTANTE_LEGAL_REQUIRED'));
    }

    if (!RFC_MORAL_REGEX.test(data.rfc)) {
      throw new BadRequestException(this.i18n.t('proveedores.RFC_MORAL_INVALID'));
    }
  }
}
