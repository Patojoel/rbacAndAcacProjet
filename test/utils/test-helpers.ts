import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { UserRole } from '../../src/modules/permissions/domain/enums/user-role.enum';

export class TestHelpers {
  constructor(private app: INestApplication) {}

  async login(email: string, password: string): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await request(this.app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });

    return response.body;
  }

  async register(email: string, password: string, firstName: string, lastName: string) {
    return request(this.app.getHttpServer())
      .post('/auth/register')
      .send({ email, password, firstName, lastName });
  }

  async createAuthenticatedAdmin() {
    // This assumes the admin seeder has run or can be run manually
    // For TDD/E2E, we might want to register a new admin or use a fixed one
    const email = `admin_${Date.now()}@test.com`;
    const password = 'Password@123';
    
    await this.register(email, password, 'Admin', 'User');
    
    // Manual role assignment (or assume registered users have role selection in test environment)
    // In our system, role assignment is a protected action.
    // For tests, we might need a direct database access to elevate the user.
    return { email, password };
  }
}
