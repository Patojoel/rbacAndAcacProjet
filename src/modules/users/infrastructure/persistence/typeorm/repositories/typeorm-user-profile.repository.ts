import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserProfileRepository } from '../../../../domain/repositories/user-profile.repository.interface';
import { UserProfile } from '../../../../domain/entities/user-profile.entity';
import { UserProfileORM } from '../entities/user-profile.orm.entity';
import { UserProfileORMMapper } from '../mappers/user-profile.orm.mapper';

@Injectable()
export class TypeORMUserProfileRepository implements IUserProfileRepository {
  constructor(
    @InjectRepository(UserProfileORM)
    private readonly repository: Repository<UserProfileORM>,
  ) {}

  async create(profile: UserProfile): Promise<UserProfile> {
    const orm = UserProfileORMMapper.toORM(profile);
    const saved = await this.repository.save(orm);
    return UserProfileORMMapper.toDomain(saved);
  }

  async findByUserId(userId: string): Promise<UserProfile | null> {
    const orm = await this.repository.findOne({ where: { userId } });
    return orm ? UserProfileORMMapper.toDomain(orm) : null;
  }

  async findById(id: string): Promise<UserProfile | null> {
    const orm = await this.repository.findOne({ where: { id } });
    return orm ? UserProfileORMMapper.toDomain(orm) : null;
  }

  async update(profile: UserProfile): Promise<UserProfile> {
    const orm = UserProfileORMMapper.toORM(profile);
    const saved = await this.repository.save(orm);
    return UserProfileORMMapper.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async findAll(): Promise<UserProfile[]> {
    const orms = await this.repository.find();
    return orms.map(orm => UserProfileORMMapper.toDomain(orm));
  }
}
