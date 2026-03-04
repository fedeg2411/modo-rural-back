import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Listing } from '../entities/listing.entity';
import { User } from '../entities/user.entity';
import { RoleLimit } from '../entities/role-limit.entity';
import { ListingMedia } from '../entities/listing-media.entity';
import { ListingPrice } from '../entities/listing-price.entity';
import { ListingFinancing } from '../entities/listing-financing.entity';
import { ListingCategory } from '../entities/listing-category.entity';
import { ListingView } from '../entities/listing-view.entity';
import { Conversation } from '../entities/conversation.entity';
import { ListingsService } from './listings.service';
import { ListingsController } from './listings.controller';
import { ListingCategoriesService } from './listing-categories.service';
import { ListingCategoriesController } from './listing-categories.controller';
import { SupabaseModule } from '../supabase/supabase.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Listing,
      ListingMedia,
      ListingPrice,
      ListingFinancing,
      ListingCategory,
      ListingView,
      Conversation,
      User,
      RoleLimit,
    ]),
    SupabaseModule,
  ],
  controllers: [ListingsController, ListingCategoriesController],
  providers: [ListingsService, ListingCategoriesService],
  exports: [ListingsService, ListingCategoriesService],
})
export class ListingsModule {}
