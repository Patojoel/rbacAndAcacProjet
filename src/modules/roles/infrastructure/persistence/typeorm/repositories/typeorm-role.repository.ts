import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { IRoleRepository, IRoleModuleRepository } from '../../../../domain/repositories/role.repository.interface';
import { Role } from '../../../../domain/entities/role.entity';
import { RoleModule } from '../../../../domain/entities/role-module.entity';
import { RoleNameVO } from '../../../../domain/value-objects/role-name.vo';
import { RoleORM } from '../entities/role.orm.entity';
import { RoleModuleORM } from '../entities/role-module.orm.entity';
import { RoleORMMapper } from '../mappers/role.orm.mapper';
import { RoleModuleORMMapper } from '../mappers/role-module.orm.mapper';

@Injectable()
export class TypeORMRoleRepository implements IRoleRepository {
  constructor(
    @InjectRepository(RoleORM)
    private readonly repository: Repository<RoleORM>,
  ) {}

  async create(role: Role): Promise<Role> {
    const orm = RoleORMMapper.toORM(role);
    const saved = await this.repository.save(orm);
    return RoleORMMapper.toDomain(saved);
  }

  async findById(id: string): Promise<Role | null> {
    const orm = await this.repository.findOne({ where: { id } });
    return orm ? RoleORMMapper.toDomain(orm) : null;
  }

  async findByName(name: RoleNameVO): Promise<Role | null> {
    const orm = await this.repository.findOne({ where: { name: name.getValue() } });
    return orm ? RoleORMMapper.toDomain(orm) : null;
  }

  async findAll(): Promise<Role[]> {
    const orms = await this.repository.find();
    return orms.map(orm => RoleORMMapper.toDomain(orm));
  }

  async update(role: Role): Promise<Role> {
    const orm = RoleORMMapper.toORM(role);
    const saved = await this.repository.save(orm);
    return RoleORMMapper.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}

@Injectable()
export class TypeORMRoleModuleRepository implements IRoleModuleRepository {
  constructor(
    @InjectRepository(RoleModuleORM)
    private readonly repository: Repository<RoleModuleORM>,
  ) {}

  async create(roleModule: RoleModule): Promise<RoleModule> {
    const orm = RoleModuleORMMapper.toORM(roleModule);
    const saved = await this.repository.save(orm);
    return RoleModuleORMMapper.toDomain(saved);
  }

  async findByRole(roleId: string): Promise<RoleModule[]> {
    const orms = await this.repository.find({ where: { roleId } });
    return orms.map(orm => RoleModuleORMMapper.toDomain(orm));
  }

  async deleteByRole(roleId: string): Promise<void> {
    await this.repository.delete({ roleId });
  }

  async saveMany(roleModules: RoleModule[]): Promise<RoleModule[]> {
    const orms = roleModules.map(rm => RoleModuleORMMapper.toORM(rm));
    const saved = await this.repository.save(orms);
    return saved.map(orm => RoleModuleORMMapper.toDomain(orm));
  }
}
