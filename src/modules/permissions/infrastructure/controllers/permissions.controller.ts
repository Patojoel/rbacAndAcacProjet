import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CheckPermissionUseCase } from '../../application/use-cases/check-permission/check-permission.use-case';
import { CheckPermissionDto } from '../../application/dto/check-permission.dto';
import { UserRole } from '../../domain/enums/user-role.enum';

@ApiTags('permissions')
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly checkPermissionUseCase: CheckPermissionUseCase) {}

  @Get('check')
  @ApiOperation({ summary: 'Check if user role has specific permission' })
  @ApiResponse({ status: 200, type: Boolean })
  check(@Query() dto: CheckPermissionDto) {
    // Hardcoded roles for demo until Auth is ready
    const mockUserRoles = [UserRole.ADMIN]; 
    return this.checkPermissionUseCase.execute(mockUserRoles, dto);
  }
}
