import { UpdateProveedorDto } from '../dto/update-proveedor.dto';

export class UpdateProveedorCommand {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateProveedorDto,
  ) {}
}
