import { RoleModule } from '../../../../domain/entities/role-module.entity';
import { RoleModuleORM } from '../entities/role-module.orm.entity';

export class RoleModuleORMMapper {
  static toDomain(orm: RoleModuleORM): RoleModule {
    return new RoleModule(
      orm.id,
      orm.roleId,
      orm.moduleCode,
      orm.action,
      orm.createdAt,
    );
  }

  static toORM(domain: RoleModule): RoleModuleORM {
    const orm = new RoleModuleORM();
    orm.id = domain.id;
    orm.roleId = domain.roleId;
    orm.moduleCode = domain.moduleCode;
    orm.action = domain.action;
    orm.createdAt = domain.createdAt;
    return orm;
  }
}
