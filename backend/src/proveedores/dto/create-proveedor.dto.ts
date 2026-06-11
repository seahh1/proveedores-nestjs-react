import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TipoPersona } from '../entities/proveedor.entity';

export class CreateProveedorDto {
  @IsEnum(TipoPersona)
  tipoPersona: TipoPersona;

  @IsString()
  @IsNotEmpty()
  nombreOrazonSocial: string;

  @IsString()
  @IsNotEmpty()
  rfc: string;

  @IsOptional()
  @IsString()
  representanteLegal?: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  telefono: string;
}
