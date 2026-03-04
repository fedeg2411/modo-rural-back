import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingMedia } from '../entities/listing-media.entity';
import { ListingMediaService } from './listing-media.service';
import { ListingMediaController } from './listing-media.controller';
import { SupabaseService } from '../supabase/supabase.service';

@Module({
  imports: [TypeOrmModule.forFeature([ListingMedia])],
  controllers: [ListingMediaController],
  providers: [ListingMediaService, SupabaseService],
  exports: [ListingMediaService],
})
export class ListingMediaModule {}
