import { Inject, Injectable } from '@nestjs/common';
import type { IUserRepository } from '../../../../auth/domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
  ) {}

  async execute(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new DomainException('User not found');
    }

    const profile = await this.userProfileRepository.findByUserId(userId);
    if (profile) {
      await this.userProfileRepository.delete(profile.id);
    }

    await this.userRepository.delete(userId);
  }
}
