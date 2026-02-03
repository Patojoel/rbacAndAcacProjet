import { Inject, Injectable } from '@nestjs/common';
import { RefreshTokenDto, AuthResponseDto } from '../../dto/auth.dto';
import type { IUserRepository, IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { UserMapper } from '../../mappers/user.mapper';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    @Inject('IRefreshTokenRepository')
    private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    private readonly jwtAdapter: JwtAdapter,
  ) {}

  public async execute(dto: RefreshTokenDto): Promise<AuthResponseDto> {
    let payload: any;
    try {
      payload = this.jwtAdapter.verify(dto.refreshToken);
    } catch (e) {
      throw new DomainException('Invalid refresh token');
    }

    const tokenInDb = await this.refreshTokenRepository.findByToken(dto.refreshToken);
    if (!tokenInDb || tokenInDb.isExpired()) {
      throw new DomainException('Invalid or expired refresh token');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new DomainException('User not found');
    }

    // Rotate refresh token
    await this.refreshTokenRepository.delete(dto.refreshToken);

    const accessToken = this.jwtAdapter.sign({ sub: user.id, email: user.getEmail().getValue(), role: user.getRole() });
    const newRefreshTokenValue = this.jwtAdapter.sign({ sub: user.id, jti: uuidv4() }, { expiresIn: '7d' });

    const newRefreshToken = new RefreshToken(
      uuidv4(),
      newRefreshTokenValue,
      user.id,
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    await this.refreshTokenRepository.create(newRefreshToken);

    return UserMapper.toResponseDto(user, accessToken, newRefreshTokenValue);
  }
}
