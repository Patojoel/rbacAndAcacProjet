import { UserProfile } from '../../../../domain/entities/user-profile.entity';
import { UserProfileORM } from '../entities/user-profile.orm.entity';

export class UserProfileORMMapper {
  static toDomain(orm: UserProfileORM): UserProfile {
    return new UserProfile(
      orm.id,
      orm.userId,
      orm.firstName,
      orm.lastName,
      orm.phone,
      orm.avatar,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toORM(domain: UserProfile): UserProfileORM {
    const orm = new UserProfileORM();
    orm.id = domain.id;
    orm.userId = domain.userId;
    orm.firstName = domain.firstName;
    orm.lastName = domain.lastName;
    orm.phone = domain.phone || '';
    orm.avatar = domain.avatar || '';
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
