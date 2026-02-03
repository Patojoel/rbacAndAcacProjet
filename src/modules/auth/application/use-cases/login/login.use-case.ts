import { Inject, Injectable } from '@nestjs/common';
import { LoginDto, AuthResponseDto } from '../../dto/auth.dto';
import type { IUserRepository, IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';
import { BcryptAdapter } from '../../../infrastructure/adapters/bcrypt.adapter';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { UserMapper } from '../../mappers/user.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { AuthDomainService } from '../../../domain/services/auth-domain.service';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    @Inject('IRefreshTokenRepository')
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    private readonly authDomainService: AuthDomainService,
    private readonly bcryptAdapter: BcryptAdapter,
    private readonly jwtAdapter: JwtAdapter,
  ) {}

  public async execute(dto: LoginDto): Promise<AuthResponseDto> {   
    const { emailVo, passVo } = this.authDomainService.validateUser(dto.email, dto.password);

    const user = await this.userRepository.findByEmail(emailVo.getValue());
    if (!user) {
      throw new DomainException('Invalid credentials');
    }

    const isPasswordValid = await this.bcryptAdapter.compare(passVo.getValue(), user.getPassword().getValue());
    if (!isPasswordValid) {
      throw new DomainException('Invalid credentials');
    }

    const accessToken = this.jwtAdapter.sign({ sub: user.id, email: user.getEmail().getValue(), role: user.getRole() });
    const refreshTokenValue = this.jwtAdapter.sign({ sub: user.id, jti: uuidv4() }, { expiresIn: '7d' });

    const refreshToken = new RefreshToken(
      uuidv4(),
      refreshTokenValue,
      user.id,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    await this.refreshTokenRepository.create(refreshToken);

    return UserMapper.toResponseDto(user, accessToken, refreshTokenValue);
  }
}
