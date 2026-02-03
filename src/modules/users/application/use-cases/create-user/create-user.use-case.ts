import { Inject, Injectable } from '@nestjs/common';
import { CreateUserDto, UserResponseDto } from '../../dto/user.dto';
import type { IUserRepository } from '../../../../auth/domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { UserProfileMapper } from '../../mappers/user-profile.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { User } from '../../../../auth/domain/entities/user.entity';
import { UserProfile } from '../../../domain/entities/user-profile.entity';
import { EmailVO } from '../../../../auth/domain/value-objects/email.vo';
import { PasswordVO } from '../../../../auth/domain/value-objects/password.vo';
import { UserRole } from '../../../../permissions/domain/enums/user-role.enum';
import { v4 as uuidv4 } from 'uuid';
import { BcryptAdapter } from '../../../../auth/infrastructure/adapters/bcrypt.adapter';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
    private readonly mapper: UserProfileMapper,
    private readonly bcryptAdapter: BcryptAdapter,
  ) {}

  async execute(dto: CreateUserDto): Promise<UserResponseDto> {
    const emailVO = EmailVO.create(dto.email);
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new DomainException('User already exists');
    }

    const hashedPassword = await this.bcryptAdapter.hash(dto.password);
    const passwordVO = PasswordVO.createFromHash(hashedPassword);

    const userId = uuidv4();
    const user = new User(
      userId,
      emailVO,
      passwordVO,
      UserRole.USER,
      []
    );

    const createdUser = await this.userRepository.create(user);

    const profile = new UserProfile(
      uuidv4(),
      userId,
      dto.firstName,
      dto.lastName,
      dto.phone,
      dto.avatar
    );

    const createdProfile = await this.userProfileRepository.create(profile);

    return this.mapper.toResponseDto(createdUser, createdProfile);
  }
}
