import { Inject, Injectable } from '@nestjs/common';
import { RoleResponseDto } from '../../dto/role.dto';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { RoleMapper } from '../../mappers/role.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';

@Injectable()
export class GetAllRolesUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
    private readonly roleMapper: RoleMapper,
  ) {}

  async execute(): Promise<RoleResponseDto[]> {
    const roles = await this.roleRepository.findAll();
    const rolesWithModules = await Promise.all(roles.map(async role => {
      const modules = await this.roleModuleRepository.findByRole(role.id);
      return this.roleMapper.toResponseDto(role, modules);
    }));
    return rolesWithModules;
  }
}

@Injectable()
export class GetRoleByIdUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
    private readonly roleMapper: RoleMapper,
  ) {}

  async execute(id: string): Promise<RoleResponseDto> {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new DomainException('Role not found');
    }
    const modules = await this.roleModuleRepository.findByRole(id);
    return this.roleMapper.toResponseDto(role, modules);
  }
}
