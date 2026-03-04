import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { RoleLimit } from '../entities/role-limit.entity';
import { UserProfileController } from './user-profile.controller';
import { UserProfileService } from './user-profile.service';
import { SupabaseService } from '../supabase/supabase.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, RoleLimit])],
  controllers: [UserProfileController],
  providers: [UserProfileService, SupabaseService],
})
export class UserProfileModule {}
