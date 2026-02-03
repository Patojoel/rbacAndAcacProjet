import { Inject, Injectable } from '@nestjs/common';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { ModuleCode } from '../../../../permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../../../permissions/domain/enums/permission-action.enum';

export interface RolePermissionsResponse {
  roleId: string;
  permissions: {
    moduleCode: ModuleCode;
    actions: PermissionAction[];
  }[];
}

@Injectable()
export class GetRolePermissionsUseCase {
  constructor(
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
  ) {}

  async execute(roleId: string): Promise<RolePermissionsResponse> {
    const roleModules = await this.roleModuleRepository.findByRole(roleId);
    
    // Group permissions by module
    const grouped = roleModules.reduce((acc, rm) => {
      let moduleEntry = acc.find(m => m.moduleCode === rm.moduleCode);
      if (!moduleEntry) {
        moduleEntry = { moduleCode: rm.moduleCode, actions: [] };
        acc.push(moduleEntry);
      }
      if (!moduleEntry.actions.includes(rm.action)) {
        moduleEntry.actions.push(rm.action);
      }
      return acc;
    }, [] as { moduleCode: ModuleCode; actions: PermissionAction[] }[]);

    return {
      roleId,
      permissions: grouped,
    };
  }
}
