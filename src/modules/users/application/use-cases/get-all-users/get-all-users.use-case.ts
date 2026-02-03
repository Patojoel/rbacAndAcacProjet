import { Inject, Injectable } from '@nestjs/common';
import { UserResponseDto } from '../../dto/user.dto';
import type { IUserRepository } from '../../../../auth/domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { UserProfileMapper } from '../../mappers/user-profile.mapper';

@Injectable()
export class GetAllUsersUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
    private readonly mapper: UserProfileMapper,
  ) {}

  async execute(): Promise<UserResponseDto[]> {
    const profiles = await this.userProfileRepository.findAll();
    const result: UserResponseDto[] = [];

    for (const profile of profiles) {
      const user = await this.userRepository.findById(profile.userId);
      if (user) {
        result.push(this.mapper.toResponseDto(user, profile));
      }
    }

    return result;
  }
}
