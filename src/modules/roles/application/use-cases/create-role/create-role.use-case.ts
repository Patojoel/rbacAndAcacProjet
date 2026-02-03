import { Inject, Injectable } from '@nestjs/common';
import { CreateRoleDto, RoleResponseDto } from '../../dto/role.dto';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { Role } from '../../../domain/entities/role.entity';
import { RoleModule } from '../../../domain/entities/role-module.entity';
import { RoleNameVO } from '../../../domain/value-objects/role-name.vo';
import { RoleMapper } from '../../mappers/role.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreateRoleUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
    private readonly roleMapper: RoleMapper,
  ) {}

  async execute(dto: CreateRoleDto): Promise<RoleResponseDto> {
    const roleName = new RoleNameVO(dto.name);
    
    const existingRole = await this.roleRepository.findByName(roleName);
    if (existingRole) {
      throw new DomainException('Role already exists');
    }

    const role = new Role(
      uuidv4(),
      roleName,
      dto.description || '',
    );

    const createdRole = await this.roleRepository.create(role);

    const roleModules = dto.modules.map(m => new RoleModule(
      uuidv4(),
      createdRole.id,
      m.moduleCode,
      m.action
    ));

    const createdModules = await this.roleModuleRepository.saveMany(roleModules);

    return this.roleMapper.toResponseDto(createdRole, createdModules);
  }
}
