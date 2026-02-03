import { Inject, Injectable } from '@nestjs/common';
import { AssignRoleDto, UserResponseDto } from '../../dto/user.dto';
import type { IUserRepository } from '../../../../auth/domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { UserProfileMapper } from '../../mappers/user-profile.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { UserRole } from '../../../../permissions/domain/enums/user-role.enum';
import type { IRoleRepository } from '../../../../roles/domain/repositories/role.repository.interface';
import { RoleNameVO } from '../../../../roles/domain/value-objects/role-name.vo';

@Injectable()
export class AssignRoleToUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
    @Inject('IRoleRepository')
    private readonly roleRepository: IRoleRepository,
    private readonly mapper: UserProfileMapper,
  ) {}

  async execute(userId: string, dto: AssignRoleDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new DomainException('User not found');
    }

    const roleName = new RoleNameVO(dto.role);
    const role = await this.roleRepository.findByName(roleName);
    if (!role) {
      throw new DomainException('Role not found');
    }

    // Update user role in auth domain
    user.setRole(dto.role as UserRole);
    await this.userRepository.update(user);

    const profile = await this.userProfileRepository.findByUserId(userId);
    if (!profile) {
      throw new DomainException('User profile not found');
    }

    return this.mapper.toResponseDto(user, profile);
  }
}
