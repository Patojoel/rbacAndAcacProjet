import dataSource from '../../../../../data-source';
import { UserORM } from '../../../../../modules/auth/infrastructure/persistence/typeorm/entities/user.orm.entity';
import { RoleORM } from '../../../../../modules/roles/infrastructure/persistence/typeorm/entities/role.orm.entity';
import { RoleModuleORM } from '../../../../../modules/roles/infrastructure/persistence/typeorm/entities/role-module.orm.entity';
import { UserProfileORM } from '../../../../../modules/users/infrastructure/persistence/typeorm/entities/user-profile.orm.entity';
import { UserRole } from '../../../../../modules/permissions/domain/enums/user-role.enum';
import { ModuleCode } from '../../../../../modules/permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../../../../modules/permissions/domain/enums/permission-action.enum';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  try {
    await dataSource.initialize();
    console.log('DataSource initialized for seeding.');

    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      // 1. Create Roles
      const roles = [
        { id: uuidv4(), name: UserRole.SUPER_ADMIN, description: 'Super Administrator with full access' },
        { id: uuidv4(), name: UserRole.ADMIN, description: 'Administrator with management access' },
        { id: uuidv4(), name: UserRole.USER, description: 'Standard user' },
      ];

      for (const roleData of roles) {
        const role = queryRunner.manager.create(RoleORM, {
          id: roleData.id,
          name: roleData.name,
          description: roleData.description,
        });
        await queryRunner.manager.save(role);
        console.log(`Role ${roleData.name} created.`);

        // 2. Assign Modules to SUPER_ADMIN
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
          console.log('All modules and permissions assigned to SUPER_ADMIN.');
        }
      }

      // 3. Create Default Admin User
      const adminEmail = 'admin@rbac.com';
      const existingAdmin = await queryRunner.manager.findOne(UserORM, { where: { email: adminEmail } });

      if (!existingAdmin) {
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
        console.log('Default admin user created.');

        const adminProfile = queryRunner.manager.create(UserProfileORM, {
          id: uuidv4(),
          userId: adminId,
          firstName: 'Super',
          lastName: 'Admin',
        });
        await queryRunner.manager.save(adminProfile);
        console.log('Admin profile created.');
      }

      await queryRunner.commitTransaction();
      console.log('Seeding completed successfully.');
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }

    await dataSource.destroy();
  } catch (err) {
    console.error('Error during seeding:', err.message);
    process.exit(1);
  }
}

seed();
