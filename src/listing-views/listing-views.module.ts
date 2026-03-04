import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingView } from '../entities/listing-view.entity';
import { ListingViewsController } from './listing-views.controller';
import { ListingViewsService } from './listing-views.service';

@Module({
  imports: [TypeOrmModule.forFeature([ListingView])],
  controllers: [ListingViewsController],
  providers: [ListingViewsService],
  exports: [ListingViewsService],
})
export class ListingViewsModule {}
