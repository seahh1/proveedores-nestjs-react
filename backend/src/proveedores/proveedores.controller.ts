import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

import { CreateProveedorCommand } from './commands/create-proveedor.command';
import { UpdateProveedorCommand } from './commands/update-proveedor.command';
import { DeleteProveedorCommand } from './commands/delete-proveedor.command';
import { GetProveedoresQuery } from './queries/get-proveedores.query';
import { GetProveedorQuery } from './queries/get-proveedor.query';
import { CreateProveedorDto } from './dto/create-proveedor.dto';
import { UpdateProveedorDto } from './dto/update-proveedor.dto';

@Controller('proveedores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProveedoresController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  findAll() {
    return this.queryBus.execute(new GetProveedoresQuery());
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.queryBus.execute(new GetProveedorQuery(id));
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateProveedorDto) {
    return this.commandBus.execute(new CreateProveedorCommand(dto));
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateProveedorDto) {
    return this.commandBus.execute(new UpdateProveedorCommand(id, dto));
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.commandBus.execute(new DeleteProveedorCommand(id));
  }
}
