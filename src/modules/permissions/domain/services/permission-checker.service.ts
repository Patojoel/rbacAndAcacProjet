import { Injectable } from '@nestjs/common';
import { ModuleCode } from '../enums/module-code.enum';
import { PermissionAction } from '../enums/permission-action.enum';
import { UserRole } from '../enums/user-role.enum';

@Injectable()
export class PermissionCheckerService {
  public checkPermission(
    userRoles: UserRole[],
    moduleCode: ModuleCode,
    action: PermissionAction,
  ): boolean {
    // Super Admin has access to everything
    if (userRoles.includes(UserRole.SUPER_ADMIN)) {
      return true;
    }

    // TODO: Connect with Role configuration in database
    // For now, we return true if user is ADMIN or MANAGER 
    // This is a placeholder for real RBAC logic
    if (userRoles.includes(UserRole.ADMIN)) {
      return true;
    }
    
    return false; 
  }

  public checkAttributeAccess(
    userId: string,
    resourceOwnerId: string,
    userRoles: UserRole[]
  ): boolean {
    // ABAC Example: Users can only access their own resources
    if (userRoles.includes(UserRole.SUPER_ADMIN) || userRoles.includes(UserRole.ADMIN)) {
      return true;
    }
    
    return userId === resourceOwnerId;
  }
}
