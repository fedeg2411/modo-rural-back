import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleChangeRequestsService } from './role-change-requests.service';
import { RoleChangeRequestsController } from './role-change-requests.controller';
import { RoleChangeRequest } from '../entities/role-change-request.entity';
import { RoleLimit } from '../entities/role-limit.entity';
import { UsersModule } from '../users/users.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleChangeRequest, RoleLimit]),
    UsersModule,
    EmailModule,
  ],
  controllers: [RoleChangeRequestsController],
  providers: [RoleChangeRequestsService],
  exports: [RoleChangeRequestsService],
})
export class RoleChangeRequestsModule {}
