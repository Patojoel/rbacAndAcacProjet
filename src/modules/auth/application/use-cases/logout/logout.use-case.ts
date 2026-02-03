import { Inject, Injectable } from '@nestjs/common';
import type { IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';

@Injectable()
export class LogoutUseCase {
  constructor(
    @Inject('IRefreshTokenRepository')
    private readonly refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  public async execute(refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.refreshTokenRepository.delete(refreshToken);
    }
  }
}
