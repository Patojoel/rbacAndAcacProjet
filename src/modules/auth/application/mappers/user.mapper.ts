import { User } from '../../domain/entities/user.entity';
import { AuthResponseDto } from '../dto/auth.dto';

export class UserMapper {
  public static toResponseDto(user: User, accessToken: string, refreshToken: string): AuthResponseDto {
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.getEmail().getValue(),
        role: user.getRole(),
      },
    };
  }
}
