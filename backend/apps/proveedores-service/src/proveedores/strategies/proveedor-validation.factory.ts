import { Injectable } from '@nestjs/common';
import { TipoPersona } from '@app/shared';
import { ProveedorValidationStrategy } from './proveedor-validation.strategy';
import { PersonaFisicaStrategy } from './persona-fisica.strategy';
import { PersonaMoralStrategy } from './persona-moral.strategy';

@Injectable()
export class ProveedorValidationFactory {
  constructor(
    private readonly personaFisicaStrategy: PersonaFisicaStrategy,
    private readonly personaMoralStrategy: PersonaMoralStrategy,
  ) {}

  getStrategy(tipoPersona: TipoPersona): ProveedorValidationStrategy {
    if (tipoPersona === TipoPersona.FISICA) {
      return this.personaFisicaStrategy;
    }

    return this.personaMoralStrategy;
  }
}
