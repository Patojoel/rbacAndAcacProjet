import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository, IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';
import { BcryptAdapter } from '../../../infrastructure/adapters/bcrypt.adapter';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { AuthDomainService } from '../../../domain/services/auth-domain.service';
import { LoginDto } from '../../dto/auth.dto';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { User } from '../../../domain/entities/user.entity';
import { EmailVO } from '../../../domain/value-objects/email.vo';
import { PasswordVO } from '../../../domain/value-objects/password.vo';
import { UserRole } from '../../../../permissions/domain/enums/user-role.enum';
import { LoginUseCase } from './login.use-case';

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let userRepository: IUserRepository;
  let bcryptAdapter: BcryptAdapter;
  let jwtAdapter: JwtAdapter;
  let refreshTokenRepository: IRefreshTokenRepository;
  let authDomainService: AuthDomainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginUseCase,
        {
          provide: 'IUserRepository',
          useValue: {
            findByEmail: jest.fn(),
          },
        },
        {
          provide: BcryptAdapter,
          useValue: {
            compare: jest.fn(),
          },
        },
        {
          provide: JwtAdapter,
          useValue: {
            sign: jest.fn(),
          },
        },
        {
          provide: 'IRefreshTokenRepository',
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: AuthDomainService,
          useValue: {
            validateUser: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<LoginUseCase>(LoginUseCase);
    userRepository = module.get('IUserRepository');
    bcryptAdapter = module.get(BcryptAdapter);
    jwtAdapter = module.get(JwtAdapter);
    refreshTokenRepository = module.get('IRefreshTokenRepository');
    authDomainService = module.get(AuthDomainService);
  });

  it('should login successfully with correct credentials', async () => {
    const dto: LoginDto = {
      email: 'test@example.com',
      password: 'Password123',
    };

    const emailVo = EmailVO.create(dto.email);
    const passVo = PasswordVO.create(dto.password);
    const hashedPassword = 'hashed_password';
    const user = new User('uuid', emailVo, PasswordVO.createFromHash(hashedPassword), UserRole.USER);

    (authDomainService.validateUser as jest.Mock).mockReturnValue({ emailVo, passVo });
    (userRepository.findByEmail as jest.Mock).mockResolvedValue(user);
    (bcryptAdapter.compare as jest.Mock).mockResolvedValue(true);
    (jwtAdapter.sign as jest.Mock).mockReturnValue('access_token');
    (jwtAdapter.sign as jest.Mock).mockReturnValueOnce('access_token').mockReturnValueOnce('refresh_token');

    const result = await useCase.execute(dto);

    expect(result.accessToken).toBe('access_token');
    expect(result.refreshToken).toBe('refresh_token');
    expect(result.user.email).toBe(dto.email);
  });

  it('should throw DomainException if user not found', async () => {
    const dto: LoginDto = {
      email: 'notfound@example.com',
      password: 'Password123',
    };

    (authDomainService.validateUser as jest.Mock).mockReturnValue({ 
      emailVo: EmailVO.create(dto.email), 
      passVo: PasswordVO.create(dto.password) 
    });
    (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute(dto)).rejects.toThrow(DomainException);
  });

  it('should throw DomainException if password incorrect', async () => {
    const dto: LoginDto = {
      email: 'test@example.com',
      password: 'WrongPassword123',
    };

    const emailVo = EmailVO.create(dto.email);
    const passVo = PasswordVO.create(dto.password);
    const user = new User('uuid', emailVo, PasswordVO.createFromHash('hashed'), UserRole.USER);

    (authDomainService.validateUser as jest.Mock).mockReturnValue({ emailVo, passVo });
    (userRepository.findByEmail as jest.Mock).mockResolvedValue(user);
    (bcryptAdapter.compare as jest.Mock).mockResolvedValue(false);

    await expect(useCase.execute(dto)).rejects.toThrow(DomainException);
  });
});
