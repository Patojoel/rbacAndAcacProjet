import { Test, TestingModule } from '@nestjs/testing';
import { RegisterUseCase } from './register.use-case';
import type { IUserRepository, IRefreshTokenRepository } from '../../../domain/repositories/auth.repository.interface';
import { AuthDomainService } from '../../../domain/services/auth-domain.service';
import { BcryptAdapter } from '../../../infrastructure/adapters/bcrypt.adapter';
import { JwtAdapter } from '../../../infrastructure/adapters/jwt.adapter';
import { RegisterDto } from '../../dto/auth.dto';
import { UserRole } from '../../../../permissions/domain/enums/user-role.enum';
import { DomainException } from '../../../../../shared/infrastructure/exceptions/domain.exception';
import { User } from '../../../domain/entities/user.entity';
import { EmailVO } from '../../../domain/value-objects/email.vo';
import { PasswordVO } from '../../../domain/value-objects/password.vo';

describe('RegisterUseCase', () => {
  let useCase: RegisterUseCase;
  let userRepository: IUserRepository;
  let authDomainService: AuthDomainService;
  let bcryptAdapter: BcryptAdapter;
  let jwtAdapter: JwtAdapter;
  let refreshTokenRepository: IRefreshTokenRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterUseCase,
        {
          provide: 'IUserRepository',
          useValue: {
            findByEmail: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: AuthDomainService,
          useValue: {
            validateUser: jest.fn(),
            createUser: jest.fn(),
          },
        },
        {
          provide: BcryptAdapter,
          useValue: {
            hash: jest.fn(),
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
      ],
    }).compile();

    useCase = module.get<RegisterUseCase>(RegisterUseCase);
    userRepository = module.get('IUserRepository');
    authDomainService = module.get(AuthDomainService);
    bcryptAdapter = module.get(BcryptAdapter);
    jwtAdapter = module.get(JwtAdapter);
    refreshTokenRepository = module.get('IRefreshTokenRepository');
  });

  it('should register a new user successfully', async () => {
    const dto: RegisterDto = {
      email: 'test@example.com',
      password: 'Password123',
      role: UserRole.USER,
    };

    const emailVo = EmailVO.create(dto.email);
    const passVo = PasswordVO.create(dto.password);
    const hashedPassword = 'hashed_password';
    const user = new User('uuid', emailVo, PasswordVO.createFromHash(hashedPassword), dto.role);

    (authDomainService.validateUser as jest.Mock).mockReturnValue({ emailVo, passVo });
    (userRepository.findByEmail as jest.Mock).mockResolvedValue(null);
    (bcryptAdapter.hash as jest.Mock).mockResolvedValue(hashedPassword);
    (authDomainService.createUser as jest.Mock).mockReturnValue(user);
    (userRepository.create as jest.Mock).mockResolvedValue(user);
    (jwtAdapter.sign as jest.Mock).mockReturnValue('access_token');
    (jwtAdapter.sign as jest.Mock).mockReturnValueOnce('access_token').mockReturnValueOnce('refresh_token');

    const result = await useCase.execute(dto);

    expect(result.accessToken).toBe('access_token');
    expect(result.user.email).toBe(dto.email);
    expect(userRepository.create).toHaveBeenCalled();
    expect(refreshTokenRepository.create).toHaveBeenCalled();
  });

  it('should throw DomainException if user already exists', async () => {
    const dto: RegisterDto = {
      email: 'existing@example.com',
      password: 'Password123',
    };

    (authDomainService.validateUser as jest.Mock).mockReturnValue({ 
      emailVo: EmailVO.create(dto.email), 
      passVo: PasswordVO.create(dto.password) 
    });
    (userRepository.findByEmail as jest.Mock).mockResolvedValue({ id: 'existing' });

    await expect(useCase.execute(dto)).rejects.toThrow(DomainException);
  });
});
