import { UpdateProveedorDto } from '@app/shared';

export class UpdateProveedorCommand {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateProveedorDto,
  ) {}
}
