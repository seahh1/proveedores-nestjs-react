import { Injectable } from '@nestjs/common';
import { TipoPersona } from '../entities/proveedor.entity';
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
    return tipoPersona === TipoPersona.FISICA ? this.personaFisicaStrategy : this.personaMoralStrategy;
  }
}
