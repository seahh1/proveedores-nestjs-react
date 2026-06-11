import { CreateProveedorDto } from '../dto/create-proveedor.dto';

export class CreateProveedorCommand {
  constructor(public readonly dto: CreateProveedorDto) {}
}
