import { Test, TestingModule } from '@nestjs/testing';
import { RefreshTokenUseCase } from './refresh-token.use-case';
import { IRefreshTokenRepository, IUserRepository } from '../../../domain/repositories/auth.repository.interface';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { RefreshTokenDto } from '../../dto/auth.dto';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { User } from '../../../domain/entities/user.entity';
import { EmailVO } from '../../../domain/value-objects/email.vo';
import { PasswordVO } from '../../../domain/value-objects/password.vo';
import { UserRole } from '../../../../permissions/domain/enums/user-role.enum';

describe('RefreshTokenUseCase', () => {
  let useCase: RefreshTokenUseCase;
  let refreshTokenRepository: IRefreshTokenRepository;
  let userRepository: IUserRepository;
  let jwtAdapter: JwtAdapter;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokenUseCase,
        {
          provide: 'IRefreshTokenRepository',
          useValue: {
            findByToken: jest.fn(),
            delete: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: 'IUserRepository',
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: JwtAdapter,
          useValue: {
            verify: jest.fn(),
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<RefreshTokenUseCase>(RefreshTokenUseCase);
    refreshTokenRepository = module.get('IRefreshTokenRepository');
    userRepository = module.get('IUserRepository');
    jwtAdapter = module.get(JwtAdapter);
  });

  it('should refresh tokens successfully', async () => {
    const dto: RefreshTokenDto = { refreshToken: 'valid_refresh_token' };
    const refreshToken = new RefreshToken('id', dto.refreshToken, 'user_id', new Date(Date.now() + 3600000));
    const user = new User('user_id', EmailVO.create('test@example.com'), PasswordVO.createFromHash('hash'), UserRole.USER);

    (jwtAdapter.verify as jest.Mock).mockReturnValue({ sub: 'user_id' });
    (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(refreshToken);
    (userRepository.findById as jest.Mock).mockResolvedValue(user);
    (jwtAdapter.sign as jest.Mock).mockReturnValue('new_access_token');
    (jwtAdapter.sign as jest.Mock).mockReturnValueOnce('new_access_token').mockReturnValueOnce('new_refresh_token');

    const result = await useCase.execute(dto);

    expect(result.accessToken).toBe('new_access_token');
    expect(result.refreshToken).toBe('new_refresh_token');
    expect(refreshTokenRepository.delete).toHaveBeenCalledWith(dto.refreshToken);
    expect(refreshTokenRepository.create).toHaveBeenCalled();
  });

  it('should throw DomainException if token invalid or expired', async () => {
    const dto: RefreshTokenDto = { refreshToken: 'invalid_token' };
    (jwtAdapter.verify as jest.Mock).mockImplementation(() => { throw new Error(); });

    await expect(useCase.execute(dto)).rejects.toThrow(DomainException);
  });

  it('should throw DomainException if token not found in db', async () => {
    const dto: RefreshTokenDto = { refreshToken: 'not_in_db' };
    (jwtAdapter.verify as jest.Mock).mockReturnValue({ sub: 'user_id' });
    (refreshTokenRepository.findByToken as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute(dto)).rejects.toThrow(DomainException);
  });
});
