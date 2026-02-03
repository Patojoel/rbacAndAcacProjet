import { Inject, Injectable } from '@nestjs/common';
import type { IRoleRepository, IRoleModuleRepository } from '../../../domain/repositories/role.repository.interface';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';

@Injectable()
export class DeleteRoleUseCase {
  constructor(
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    @Inject('IRoleModuleRepository')
    private readonly roleModuleRepository: IRoleModuleRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const role = await this.roleRepository.findById(id);
    if (!role) {
      throw new DomainException('Role not found');
    }
    
    // In a real app we might check if users are assigned to this role
    await this.roleModuleRepository.deleteByRole(id);
    await this.roleRepository.delete(id);
  }
}
