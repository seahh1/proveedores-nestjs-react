import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  CreateProveedorDto,
  JwtAuthGuard,
  Roles,
  RolesGuard,
  UpdateProveedorDto,
  UserRole,
} from '@app/shared';

import { ProveedoresService } from './proveedores.service';

@Controller('proveedores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProveedoresController {
  constructor(private readonly proveedoresService: ProveedoresService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.EJECUTIVO)
  async findAll(): Promise<unknown> {
    return this.proveedoresService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.EJECUTIVO)
  async findOne(@Param('id') id: string): Promise<unknown> {
    return this.proveedoresService.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Body() dto: CreateProveedorDto): Promise<unknown> {
    return this.proveedoresService.create(dto);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProveedorDto,
  ): Promise<unknown> {
    return this.proveedoresService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string): Promise<unknown> {
    return this.proveedoresService.remove(id);
  }
}
