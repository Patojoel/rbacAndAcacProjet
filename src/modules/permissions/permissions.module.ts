import { Module } from '@nestjs/common';
import { PermissionsController } from './infrastructure/controllers/permissions.controller';
import { PermissionCheckerService } from './domain/services/permission-checker.service';
import { CheckPermissionUseCase } from './application/use-cases/check-permission/check-permission.use-case';
import { PermissionsGuard } from './infrastructure/guards/permissions.guard';
import { RolesGuard } from './infrastructure/guards/roles.guard';

@Module({
  controllers: [PermissionsController],
  providers: [
    PermissionCheckerService,
    CheckPermissionUseCase,
    PermissionsGuard,
    RolesGuard,
  ],
  exports: [PermissionCheckerService, PermissionsGuard, RolesGuard],
})
export class PermissionsModule {}
