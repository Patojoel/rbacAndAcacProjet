import { ModuleCode } from '../enums/module-code.enum';
import { PermissionAction } from '../enums/permission-action.enum';
import { UserRole } from '../enums/user-role.enum';

export class Permission {
  constructor(
    public readonly moduleCode: ModuleCode,
    public readonly action: PermissionAction,
    public readonly allowedRoles: UserRole[] = [],
  ) {}

  public hasRole(role: UserRole): boolean {
    return this.allowedRoles.includes(role);
  }
}
