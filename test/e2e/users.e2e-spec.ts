import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { TestDatabase } from '../utils/test-database';
import { UserRole } from '../../src/modules/permissions/domain/enums/user-role.enum';

describe('UsersModule (e2e)', () => {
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
    await testDb.seed(); // Populates 'admin@test.com'

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    
    adminToken = loginRes.body.accessToken;
  });

  it('/users (GET) - Get all users as Admin', async () => {
    const response = await request(app.getHttpServer())
      .get('/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    // At least the admin user should be there
    expect(response.body.length).toBeGreaterThan(0);
  });

  it('/users/:id/role (PATCH) - Assign role', async () => {
    // 1. Register a normal user
    const regRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'user@test.com',
        password: 'Password@123',
        firstName: 'Normal',
        lastName: 'User'
      });
    
    const userId = regRes.body.user.id;

    // 2. Assign ADMIN role
    const response = await request(app.getHttpServer())
      .put(`/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: UserRole.ADMIN })
      .expect(200);

    expect(response.body.role).toBe(UserRole.ADMIN);
  });

  it('/users/profile (PATCH) - Update own profile', async () => {
    // 1. Member login
    const regRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'member@test.com',
        password: 'Password@123',
        firstName: 'OldName',
        lastName: 'OldLast'
      });
    
    const memberToken = regRes.body.accessToken;

    // 2. Update profile
    const profileData = {
      firstName: 'NewName',
      lastName: 'NewLast',
      phone: '123456789'
    };

    const response = await request(app.getHttpServer())
      .patch('/users/profile')
      .set('Authorization', `Bearer ${memberToken}`)
      .send(profileData)
      .expect(200);

    expect(response.body.firstName).toBe(profileData.firstName);
    expect(response.body.lastName).toBe(profileData.lastName);
  });
});
