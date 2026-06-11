import { CreateProveedorDto } from '@app/shared';

export class CreateProveedorCommand {
  constructor(public readonly dto: CreateProveedorDto) {}
}
