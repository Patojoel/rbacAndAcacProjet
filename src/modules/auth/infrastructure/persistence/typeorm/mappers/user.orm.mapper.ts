import { User } from '../../../../domain/entities/user.entity';
import { UserORM } from '../entities/user.orm.entity';
import { EmailVO } from '../../../../domain/value-objects/email.vo';
import { PasswordVO } from '../../../../domain/value-objects/password.vo';

export class UserORMMapper {
  public static toDomain(orm: UserORM): User {
    return new User(
      orm.id,
      EmailVO.create(orm.email),
      PasswordVO.createFromHash(orm.password),
      orm.role,
      orm.activeModules || [],
      orm.createdAt,
      orm.updatedAt,
    );
  }

  public static toOrm(domain: User): UserORM {
    const orm = new UserORM();
    orm.id = domain.id;
    orm.email = domain.getEmail().getValue();
    orm.password = domain.getPassword().getValue();
    orm.role = domain.getRole();
    orm.activeModules = domain.getActiveModules();
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
