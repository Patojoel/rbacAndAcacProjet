import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserRepository, IRefreshTokenRepository } from '../../../../domain/repositories/auth.repository.interface';
import { User } from '../../../../domain/entities/user.entity';
import { RefreshToken } from '../../../../domain/entities/refresh-token.entity';
import { UserORM } from '../entities/user.orm.entity';
import { RefreshTokenORM } from '../entities/refresh-token.orm.entity';
import { UserORMMapper } from '../mappers/user.orm.mapper';
import { RefreshTokenORMMapper } from '../mappers/refresh-token.orm.mapper';

@Injectable()
export class TypeORMUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserORM)
    private readonly repository: Repository<UserORM>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const orm = await this.repository.findOneBy({ id });
    return orm ? UserORMMapper.toDomain(orm) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const orm = await this.repository.findOneBy({ email });
    return orm ? UserORMMapper.toDomain(orm) : null;
  }

  async create(user: User): Promise<User> {
    const orm = UserORMMapper.toOrm(user);
    const saved = await this.repository.save(orm);
    return UserORMMapper.toDomain(saved);
  }

  async update(user: User): Promise<User> {
    const orm = UserORMMapper.toOrm(user);
    const saved = await this.repository.save(orm);
    return UserORMMapper.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}

@Injectable()
export class TypeORMRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenORM)
    private readonly repository: Repository<RefreshTokenORM>,
  ) {}

  async create(refreshToken: RefreshToken): Promise<RefreshToken> {
    const orm = RefreshTokenORMMapper.toOrm(refreshToken);
    const saved = await this.repository.save(orm);
    return RefreshTokenORMMapper.toDomain(saved);
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    const orm = await this.repository.findOneBy({ token });
    return orm ? RefreshTokenORMMapper.toDomain(orm) : null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.repository.delete({ userId });
  }

  async delete(token: string): Promise<void> {
    await this.repository.delete({ token });
  }
}
