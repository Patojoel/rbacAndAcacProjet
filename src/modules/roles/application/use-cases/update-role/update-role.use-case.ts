import { Inject, Injectable } from '@nestjs/common';
import { UpdateRoleDto, RoleResponseDto } from '../../dto/role.dto';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { RoleModule } from '../../../domain/entities/role-module.entity';
import { RoleNameVO } from '../../../domain/value-objects/role-name.vo';
import { RoleMapper } from '../../mappers/role.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UpdateRoleUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
    private readonly roleMapper: RoleMapper,
  ) {}

  async execute(id: string, dto: UpdateRoleDto): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new DomainException('Role not found');
    }

    if (dto.name) {
      const newName = new RoleNameVO(dto.name);
      const existing = await this.roleRepository.findByName(newName);
      if (existing && existing.id !== id) {
        throw new DomainException('Role name already exists');
      }
      role.updateName(newName);
    }

    if (dto.description !== undefined) {
      role.updateDescription(dto.description);
    }

    const updatedRole = await this.roleRepository.update(role);

    if (dto.modules) {
      await this.roleModuleRepository.deleteByRole(id);
      const newModules = dto.modules.map(m => new RoleModule(
        uuidv4(),
        id,
        m.moduleCode,
        m.action
      ));
      await this.roleModuleRepository.saveMany(newModules);
    }

    const finalModules = await this.roleModuleRepository.findByRole(id);
    return this.roleMapper.toResponseDto(updatedRole, finalModules);
  }
}
