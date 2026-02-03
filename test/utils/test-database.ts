import { DataSource } from 'typeorm';
import { Client } from 'pg';
import { join } from 'path';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UserORM } from '../../src/modules/auth/infrastructure/persistence/typeorm/entities/user.orm.entity';
import { RoleORM } from '../../src/modules/roles/infrastructure/persistence/typeorm/entities/role.orm.entity';
import { RoleModuleORM } from '../../src/modules/roles/infrastructure/persistence/typeorm/entities/role-module.orm.entity';
import { UserProfileORM } from '../../src/modules/users/infrastructure/persistence/typeorm/entities/user-profile.orm.entity';
import { UserRole } from '../../src/modules/permissions/domain/enums/user-role.enum';
import { ModuleCode } from '../../src/modules/permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../src/modules/permissions/domain/enums/permission-action.enum';
export class TestDatabase {
  private dataSource: DataSource;
  private dbName = 'rbac_db_test';

  async setup() {
    await this.ensureDatabaseExists();
    
    this.dataSource = new DataSource({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      username: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'Patohjoel',
      database: this.dbName,
      entities: [join(__dirname, '../../src/**/*.orm.entity{.ts,.js}')],
      migrations: [join(__dirname, '../../src/shared/infrastructure/persistence/typeorm/migrations/*{.ts,.js}')],
      synchronize: false,
      logging: false,
    });

    await this.dataSource.initialize();
    await this.dataSource.runMigrations();
  }

  async cleanup() {
    if (this.dataSource && this.dataSource.isInitialized) {
      const entities = this.dataSource.entityMetadatas;
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      for (const entity of entities) {
        await queryRunner.query(`TRUNCATE "${entity.tableName}" CASCADE;`);
      }
      await queryRunner.release();
    }
  }

  async seed() {
    if (!this.dataSource || !this.dataSource.isInitialized) {
      throw new Error('DataSource not initialized');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Create Roles
      const roles = [
        { id: uuidv4(), name: UserRole.SUPER_ADMIN, description: 'Super Administrator' },
        { id: uuidv4(), name: UserRole.ADMIN, description: 'Administrator' },
        { id: uuidv4(), name: UserRole.USER, description: 'Standard user' },
      ];

      for (const roleData of roles) {
        const role = queryRunner.manager.create(RoleORM, {
          id: roleData.id,
          name: roleData.name,
          description: roleData.description,
        });
        await queryRunner.manager.save(role);

        if (roleData.name === UserRole.SUPER_ADMIN) {
          const modules = Object.values(ModuleCode);
          const actions = Object.values(PermissionAction);

          for (const moduleCode of modules) {
            for (const action of actions) {
              const roleModule = queryRunner.manager.create(RoleModuleORM, {
                id: uuidv4(),
                roleId: role.id,
                moduleCode: moduleCode as ModuleCode,
                action: action as PermissionAction,
              });
              await queryRunner.manager.save(roleModule);
            }
          }
        }
      }

      // 2. Create Default Admin User
      const adminEmail = 'admin@test.com';
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminId = uuidv4();
      
      const adminUser = queryRunner.manager.create(UserORM, {
        id: adminId,
        email: adminEmail,
        password: hashedPassword,
        role: UserRole.SUPER_ADMIN,
        activeModules: Object.values(ModuleCode),
      });
      await queryRunner.manager.save(adminUser);

      const adminProfile = queryRunner.manager.create(UserProfileORM, {
        id: uuidv4(),
        userId: adminId,
        firstName: 'Super',
        lastName: 'Admin',
      });
      await queryRunner.manager.save(adminProfile);

      await queryRunner.commitTransaction();
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async teardown() {
    if (this.dataSource && this.dataSource.isInitialized) {
      await this.dataSource.destroy();
    }
  }

  private async ensureDatabaseExists() {
    const client = new Client({
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      user: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'Patohjoel',
      database: 'postgres',
    });

    await client.connect();
    
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${this.dbName}'`);
    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE ${this.dbName}`);
    }
    
    await client.end();
  }

  getDataSource() {
    return this.dataSource;
  }
}
