import { BaseEntity } from '../../../../shared/domain/base-entity';
import { ModuleCode } from '../../../permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../../permissions/domain/enums/permission-action.enum';

export class RoleModule extends BaseEntity {
  constructor(
    public readonly id: string,
    public readonly roleId: string,
    public readonly moduleCode: ModuleCode,
    public readonly action: PermissionAction,
    public readonly createdAt: Date = new Date(),
  ) {
    super();
  }
}
