import { Injectable } from '@nestjs/common';
import { UserProfile } from '../../domain/entities/user-profile.entity';
import { User } from '../../../auth/domain/entities/user.entity';
import { UserResponseDto } from '../dto/user.dto';

@Injectable()
export class UserProfileMapper {
  toResponseDto(user: User, profile: UserProfile): UserResponseDto {
    return {
      id: user.id,
      email: user.getEmail().getValue(),
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      avatar: profile.avatar,
      role: user.getRole(),
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }
}
