import { Role } from '../../../../domain/entities/role.entity';
import { RoleORM } from '../entities/role.orm.entity';
import { RoleNameVO } from '../../../../domain/value-objects/role-name.vo';

export class RoleORMMapper {
  static toDomain(orm: RoleORM): Role {
    return new Role(
      orm.id,
      new RoleNameVO(orm.name),
      orm.description,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toORM(domain: Role): RoleORM {
    const orm = new RoleORM();
    orm.id = domain.id;
    orm.name = domain.getName().getValue();
    orm.description = domain.getDescription();
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
