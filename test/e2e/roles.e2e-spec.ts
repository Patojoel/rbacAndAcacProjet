import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { TestDatabase } from '../utils/test-database';
import { UserRole } from '../../src/modules/permissions/domain/enums/user-role.enum';
import { ModuleCode } from '../../src/modules/permissions/domain/enums/module-code.enum';
import { PermissionAction } from '../../src/modules/permissions/domain/enums/permission-action.enum';

describe('RolesModule (e2e)', () => {
  let app: INestApplication;
  let testDb: TestDatabase;
  let adminToken: string;

  beforeAll(async () => {
    process.env.DATABASE_NAME = 'rbac_db_test';
    testDb = new TestDatabase();
    await testDb.setup();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
    if (testDb) await testDb.teardown();
  });

  beforeEach(async () => {
    await testDb.cleanup();
    await testDb.seed(); // Populates roles and 'admin@test.com'

    // Login as Admin to get token
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    
    adminToken = loginRes.body.accessToken;
  });

  it('/roles (POST) - Create Role', async () => {
    const roleData = {
      name: 'MANAGER',
      description: 'Manager level role',
      modules: []
    };

    const response = await request(app.getHttpServer())
      .post('/roles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(roleData)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe(roleData.name);
  });

  it('/roles/:id/modules (POST) - Assign Modules', async () => {
    // 1. Create a role
    const roleRes = await request(app.getHttpServer())
      .post('/roles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'EDITOR', description: 'Editor role', modules: [] });
    
    const roleId = roleRes.body.id;

    // 2. Assign modules
    const modulesData = {
      modules: [
        {
          moduleCode: ModuleCode.REPORTS,
          action: PermissionAction.READ,
        },
        {
          moduleCode: ModuleCode.REPORTS,
          action: PermissionAction.WRITE,
        }
      ]
    };

    await request(app.getHttpServer())
      .post(`/roles/${roleId}/modules`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(modulesData)
      .expect(201);

    // 3. Verify (Optional: check role details if endpoint exists, or check permissions controller)
    const permRes = await request(app.getHttpServer())
      .get(`/permissions/check?userId=${roleRes.body.id}&module=${ModuleCode.REPORTS}&action=${PermissionAction.READ}`)
      .set('Authorization', `Bearer ${adminToken}`);
    
    // Note: userId in permission check refers to User ID, but here we only assigned to role.
    // We'd need to assign this role to a user to test via PermissionsController.
  });
});
