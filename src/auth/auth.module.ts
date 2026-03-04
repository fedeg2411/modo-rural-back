import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupabaseAuthGuard } from './supabase.guard';
import { AuthController } from './auth.controller';
import { PasswordRecoveryController } from './password-recovery.controller';
import { SupabaseModule } from '../supabase/supabase.module';
import { User } from '../entities/user.entity';

@Module({
  imports: [ConfigModule, SupabaseModule, TypeOrmModule.forFeature([User])],
  controllers: [AuthController, PasswordRecoveryController],
  providers: [SupabaseAuthGuard],
  exports: [SupabaseAuthGuard],
})
export class AuthModule {}
