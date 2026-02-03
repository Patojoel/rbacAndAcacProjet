import { Inject, Injectable } from '@nestjs/common';
import { RegisterDto, AuthResponseDto } from '../../dto/auth.dto';
import type { IUserRepository, IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';
import type { IUserProfileRepository } from '../../../../users/domain/repositories/user-profile.repository.interface';
import { UserProfile } from '../../../../users/domain/entities/user-profile.entity';
import { AuthDomainService } from '../../../domain/services/auth-domain.service';
import { BcryptAdapter } from '../../../infrastructure/adapters/bcrypt.adapter';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { UserMapper } from '../../mappers/user.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { PasswordVO } from '../../../domain/value-objects/password.vo';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IRefreshTokenRepository')
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject('IUserProfileRepository')
    private readonly userProfileRepository: IUserProfileRepository,
    private readonly authDomainService: AuthDomainService,
    private readonly bcryptAdapter: BcryptAdapter,
    private readonly jwtAdapter: JwtAdapter,
  ) {}

  public async execute(dto: RegisterDto): Promise<AuthResponseDto> {
    const { emailVo, passVo } = this.authDomainService.validateUser(dto.email, dto.password);

    const existingUser = await this.userRepository.findByEmail(emailVo.getValue());
    if (existingUser) {
      throw new DomainException('User already exists');
    }

    const hashedPassword = await this.bcryptAdapter.hash(passVo.getValue());
    const hashedPassVo = PasswordVO.createFromHash(hashedPassword);

    const user = this.authDomainService.createUser(emailVo, hashedPassVo, dto.role);
    await this.userRepository.create(user);

    const accessToken = this.jwtAdapter.sign({ sub: user.id, email: user.getEmail().getValue(), role: user.getRole() });
    const refreshTokenValue = this.jwtAdapter.sign({ sub: user.id, jti: uuidv4() }, { expiresIn: '7d' });

    const refreshToken = new RefreshToken(
      uuidv4(),
      refreshTokenValue,
      user.id,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    await this.refreshTokenRepository.create(refreshToken);
    
    // Create Profile
    const profile = new UserProfile(
      uuidv4(),
      user.id,
      dto.firstName,
      dto.lastName
    );
    await this.userProfileRepository.create(profile);

    return UserMapper.toResponseDto(user, accessToken, refreshTokenValue);
  }
}
