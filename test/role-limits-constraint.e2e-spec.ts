import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Role Limits - Constraint Test (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Users Role Assignment (PATCH /role-limits/admin/users/:userId/role-limit)', () => {
    it('should verify users_role_check constraint allows usuario_diamond', async () => {
      // This test will fail if the CHECK constraint hasn't been updated
      const userId = '5cca005d-03c2-4d5f-b654-c1cc411827f7';
      
      const response = await request(app.getHttpServer())
        .patch(`/role-limits/admin/users/${userId}/role-limit`)
        .set('Authorization', `Bearer ${process.env.TEST_AUTH_TOKEN || 'dummy-token'}`)
        .send({ role: 'usuario_diamond' });

      // Should not be 500 with "users_role_check" error
      // If it is 500, the constraint hasn't been updated in the database
      if (response.status === 500 && response.body.message.includes('users_role_check')) {
        throw new Error(
          'CONSTRAINT NOT UPDATED: The users_role_check constraint in the database still does not allow usuario_diamond. ' +
          'Run the migration script: supabase/sql/20251126_alter_users_role_check.sql',
        );
      }

      expect(response.status).not.toBe(500);
    });

    it('should verify users_role_check constraint allows usuario_plus', async () => {
      const userId = '5cca005d-03c2-4d5f-b654-c1cc411827f7';
      
      const response = await request(app.getHttpServer())
        .patch(`/role-limits/admin/users/${userId}/role-limit`)
        .set('Authorization', `Bearer ${process.env.TEST_AUTH_TOKEN || 'dummy-token'}`)
        .send({ role: 'usuario_plus' });

      if (response.status === 500 && response.body.message.includes('users_role_check')) {
        throw new Error(
          'CONSTRAINT NOT UPDATED: The users_role_check constraint in the database still does not allow usuario_plus. ' +
          'Run the migration script: supabase/sql/20251126_alter_users_role_check.sql',
        );
      }

      expect(response.status).not.toBe(500);
    });
  });
});
