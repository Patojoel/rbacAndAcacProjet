import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CreateRoleUseCase } from '../../application/use-cases/create-role/create-role.use-case';
import { AssignModulesUseCase } from '../../application/use-cases/assign-modules/assign-modules.use-case';
import { GetAllRolesUseCase, GetRoleByIdUseCase } from '../../application/use-cases/get-roles/get-roles.use-case';
import { UpdateRoleUseCase } from '../../application/use-cases/update-role/update-role.use-case';
import { DeleteRoleUseCase } from '../../application/use-cases/delete-role/delete-role.use-case';
import { GetRolePermissionsUseCase, RolePermissionsResponse } from '../../application/use-cases/get-role-permissions/get-role-permissions.use-case';
import { CreateRoleDto, UpdateRoleDto, RoleResponseDto, RoleModuleDto } from '../../application/dto/role.dto';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../../permissions/infrastructure/guards/roles.guard';
import { Roles } from '../../../permissions/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../../permissions/domain/enums/user-role.enum';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly assignModulesUseCase: AssignModulesUseCase,
    private readonly getAllRolesUseCase: GetAllRolesUseCase,
    private readonly getRoleByIdUseCase: GetRoleByIdUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
    private readonly getRolePermissionsUseCase: GetRolePermissionsUseCase,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({ status: 201, type: RoleResponseDto })
  async create(@Body() dto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.createRoleUseCase.execute(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all roles' })
  @ApiResponse({ status: 200, type: [RoleResponseDto] })
  async findAll(): Promise<RoleResponseDto[]> {
    return this.getAllRolesUseCase.execute();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get role by id' })
  @ApiResponse({ status: 200, type: RoleResponseDto })
  async findOne(@Param('id') id: string): Promise<RoleResponseDto> {
    return this.getRoleByIdUseCase.execute(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a role' })
  @ApiResponse({ status: 200, type: RoleResponseDto })
  async update(@Param('id') id: string, @Body() dto: UpdateRoleDto): Promise<RoleResponseDto> {
    return this.updateRoleUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a role' })
  @ApiResponse({ status: 204 })
  async delete(@Param('id') id: string): Promise<void> {
    await this.deleteRoleUseCase.execute(id);
  }

  @Get(':id/permissions')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get role permissions' })
  @ApiResponse({ status: 200 })
  async getPermissions(@Param('id') id: string): Promise<RolePermissionsResponse> {
    return this.getRolePermissionsUseCase.execute(id);
  }

  @Post(':id/modules')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Assign modules to role' })
  @ApiResponse({ status: 201, type: RoleResponseDto })
  async assignModules(@Param('id') id: string, @Body() dto: { modules: RoleModuleDto[] }): Promise<RoleResponseDto> {
    return this.assignModulesUseCase.execute(id, dto);
  }
}
