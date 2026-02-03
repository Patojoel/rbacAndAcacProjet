import { Injectable } from '@nestjs/common';
import { PermissionCheckerService } from '../../../domain/services/permission-checker.service';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { CheckPermissionDto } from '../../dto/check-permission.dto';

@Injectable()
export class CheckPermissionUseCase {
  constructor(private readonly permissionChecker: PermissionCheckerService) {}

  public execute(userRoles: UserRole[], dto: CheckPermissionDto): boolean {
    return this.permissionChecker.checkPermission(
      userRoles,
      dto.module,
      dto.action,
    );
  }
}
