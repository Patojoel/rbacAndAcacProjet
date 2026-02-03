import { Inject, Injectable } from '@nestjs/common';
import { RoleModuleDto, RoleResponseDto } from '../../dto/role.dto';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { RoleModule } from '../../../domain/entities/role-module.entity';
import { RoleMapper } from '../../mappers/role.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AssignModulesUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
    private readonly roleMapper: RoleMapper,
  ) {}

  async execute(roleId: string, dto: { modules: RoleModuleDto[] }): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new DomainException('Role not found');
    }

    // Delete existing modules for this role
    await this.roleModuleRepository.deleteByRole(roleId);

    // Create new modules
    const roleModules = dto.modules.map(m => new RoleModule(
      uuidv4(),
      roleId,
      m.moduleCode,
      m.action
    ));

    const createdModules = await this.roleModuleRepository.saveMany(roleModules);

    return this.roleMapper.toResponseDto(role, createdModules);
  }
}
