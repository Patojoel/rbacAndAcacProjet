import { RefreshToken } from '../../../../domain/entities/refresh-token.entity';
import { RefreshTokenORM } from '../entities/refresh-token.orm.entity';

export class RefreshTokenORMMapper {
  public static toDomain(orm: RefreshTokenORM): RefreshToken {
    return new RefreshToken(
      orm.id,
      orm.token,
      orm.userId,
      orm.expiresAt,
      orm.createdAt,
    );
  }

  public static toOrm(domain: RefreshToken): RefreshTokenORM {
    const orm = new RefreshTokenORM();
    orm.id = domain.id;
    orm.token = domain.token;
    orm.userId = domain.userId;
    orm.expiresAt = domain.expiresAt;
    orm.createdAt = domain.createdAt;
    return orm;
  }
}
