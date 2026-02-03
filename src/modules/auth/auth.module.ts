import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { UserORM } from './infrastructure/persistence/typeorm/entities/user.orm.entity';
import { RefreshTokenORM } from './infrastructure/persistence/typeorm/entities/refresh-token.orm.entity';
import { TypeORMUserRepository, TypeORMRefreshTokenRepository } from './infrastructure/persistence/typeorm/repositories/typeorm-auth.repository';
import { AuthDomainService } from './domain/services/auth-domain.service';
import { BcryptAdapter } from './infrastructure/adapters/bcrypt.adapter';
import { JwtAdapter } from './infrastructure/adapters/jwt.adapter';
import { LoginUseCase } from './application/use-cases/login/login.use-case';
import { RegisterUseCase } from './application/use-cases/register/register.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token/refresh-token.use-case';
import { LogoutUseCase } from './application/use-cases/logout/logout.use-case';
import { AuthController } from './infrastructure/controllers/auth.controller';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
    TypeOrmModule.forFeature([UserORM, RefreshTokenORM]),
    forwardRef(() => UsersModule),
  ],
  controllers: [AuthController],
  providers: [
    AuthDomainService,
    BcryptAdapter,
    JwtAdapter,
    JwtStrategy,
    {
      provide: 'IUserRepository',
      useClass: TypeORMUserRepository,
    },
    {
      provide: 'IRefreshTokenRepository',
      useClass: TypeORMRefreshTokenRepository,
    },
    LoginUseCase,
    RegisterUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
  ],
  exports: [
    'IUserRepository',
    'IRefreshTokenRepository',
    JwtAdapter,
    BcryptAdapter,
  ],
})
export class AuthModule {}
