import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserProfileORM } from './infrastructure/persistence/typeorm/entities/user-profile.orm.entity';
import { TypeORMUserProfileRepository } from './infrastructure/persistence/typeorm/repositories/typeorm-user-profile.repository';
import { UserProfileMapper } from './application/mappers/user-profile.mapper';
import { GetAllUsersUseCase } from './application/use-cases/get-all-users/get-all-users.use-case';
import { GetUserByIdUseCase } from './application/use-cases/get-user-by-id/get-user-by-id.use-case';
import { CreateUserUseCase } from './application/use-cases/create-user/create-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/update-user/update-user.use-case';
import { DeleteUserUseCase } from './application/use-cases/delete-user/delete-user.use-case';
import { AssignRoleToUserUseCase } from './application/use-cases/assign-role/assign-role.use-case';
import { UsersController } from './infrastructure/controllers/users.controller';
import { AuthModule } from '../auth/auth.module';
import { RolesModule } from '../roles/roles.module';
import { PermissionsModule } from '../permissions/permissions.module';
import { UserDomainService } from './domain/services/user-domain.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserProfileORM]),
    forwardRef(() => AuthModule),
    forwardRef(() => RolesModule),
    PermissionsModule,
  ],
  controllers: [UsersController],
  providers: [
    UserProfileMapper,
    UserDomainService,
    {
      provide: 'IUserProfileRepository',
      useClass: TypeORMUserProfileRepository,
    },
    GetAllUsersUseCase,
    GetUserByIdUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    AssignRoleToUserUseCase,
  ],
  exports: [
    'IUserProfileRepository',
  ],
})
export class UsersModule {}
