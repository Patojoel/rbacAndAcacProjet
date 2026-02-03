import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleORM } from './infrastructure/persistence/typeorm/entities/role.orm.entity';
import { RoleModuleORM } from './infrastructure/persistence/typeorm/entities/role-module.orm.entity';
import { TypeORMRoleRepository, TypeORMRoleModuleRepository } from './infrastructure/persistence/typeorm/repositories/typeorm-role.repository';
import { RoleMapper } from './application/mappers/role.mapper';
import { CreateRoleUseCase } from './application/use-cases/create-role/create-role.use-case';
import { GetAllRolesUseCase, GetRoleByIdUseCase } from './application/use-cases/get-roles/get-roles.use-case';
import { UpdateRoleUseCase } from './application/use-cases/update-role/update-role.use-case';
import { DeleteRoleUseCase } from './application/use-cases/delete-role/delete-role.use-case';
import { GetRolePermissionsUseCase } from './application/use-cases/get-role-permissions/get-role-permissions.use-case';
import { AssignModulesUseCase } from './application/use-cases/assign-modules/assign-modules.use-case';
import { RolesController } from './infrastructure/controllers/roles.controller';
import { AuthModule } from '../auth/auth.module';
import { PermissionsModule } from '../permissions/permissions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleORM, RoleModuleORM]),
    forwardRef(() => AuthModule),
    PermissionsModule,
  ],
  controllers: [RolesController],
  providers: [
    RoleMapper,
    {
      provide: 'IRoleRepository',
      useClass: TypeORMRoleRepository,
    },
    {
      provide: 'IRoleModuleRepository',
      useClass: TypeORMRoleModuleRepository,
    },
    CreateRoleUseCase,
    GetAllRolesUseCase,
    GetRoleByIdUseCase,
    UpdateRoleUseCase,
    DeleteRoleUseCase,
    GetRolePermissionsUseCase,
    AssignModulesUseCase,
  ],
  exports: [
    'IRoleRepository',
    'IRoleModuleRepository',
  ],
})
export class RolesModule {}
