import { Role } from '../entities/role.entity';
import { RoleModule } from '../entities/role-module.entity';
import { RoleNameVO } from '../value-objects/role-name.vo';

export interface IRoleRepository {
  create(role: Role): Promise<Role>;
  findById(id: string): Promise<Role | null>;
  findByName(name: RoleNameVO): Promise<Role | null>;
  findAll(): Promise<Role[]>;
  update(role: Role): Promise<Role>;
  delete(id: string): Promise<void>;
}

export interface IRoleModuleRepository {
  create(roleModule: RoleModule): Promise<RoleModule>;
  findByRole(roleId: string): Promise<RoleModule[]>;
  deleteByRole(roleId: string): Promise<void>;
  saveMany(roleModules: RoleModule[]): Promise<RoleModule[]>;
}
