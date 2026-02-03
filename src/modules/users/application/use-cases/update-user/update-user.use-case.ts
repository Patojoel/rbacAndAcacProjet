import { Inject, Injectable } from '@nestjs/common';
import { UpdateUserDto, UserResponseDto } from '../../dto/user.dto';
import type { IUserRepository } from '../../../../auth/domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { UserProfileMapper } from '../../mappers/user-profile.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
    private readonly mapper: UserProfileMapper,
  ) {}

  async execute(userId: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const profile = await this.userProfileRepository.findByUserId(userId);
    if (!profile) {
      throw new DomainException('User profile not found');
    }

    profile.updateProfile(dto);
    const updatedProfile = await this.userProfileRepository.update(profile);
    
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new DomainException('User not found');
    }

    return this.mapper.toResponseDto(user, updatedProfile);
  }
}
