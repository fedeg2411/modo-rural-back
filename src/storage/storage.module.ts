import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';
import { SupabaseService } from '../supabase/supabase.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [StorageController],
  providers: [StorageService, SupabaseService],
  exports: [StorageService],
})
export class StorageModule {}
