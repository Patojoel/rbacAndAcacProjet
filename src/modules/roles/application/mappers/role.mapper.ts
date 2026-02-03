import { Injectable } from '@nestjs/common';
import { Role } from '../../domain/entities/role.entity';
import { RoleModule } from '../../domain/entities/role-module.entity';
import { RoleResponseDto, RoleModuleDto } from '../dto/role.dto';

@Injectable()
export class RoleMapper {
  toResponseDto(role: Role, roleModules: RoleModule[] = []): RoleResponseDto {
    return {
      id: role.id,
      name: role.getName().getValue(),
      description: role.getDescription(),
      modules: roleModules.map(rm => ({
        moduleCode: rm.moduleCode,
        action: rm.action,
      })),
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}
