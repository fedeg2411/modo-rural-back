import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleLimitsController } from './role-limits.controller';
import { RoleLimitsService } from './role-limits.service';
import { RoleLimit } from '../entities/role-limit.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([RoleLimit]), UsersModule],
  controllers: [RoleLimitsController],
  providers: [RoleLimitsService],
  exports: [RoleLimitsService],
})
export class RoleLimitsModule {}
