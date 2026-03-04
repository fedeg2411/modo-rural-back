import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingFavorite } from '../entities/listing-favorite.entity';
import { ListingFavoritesController } from './listing-favorites.controller';
import { ListingFavoritesService } from './listing-favorites.service';

@Module({
  imports: [TypeOrmModule.forFeature([ListingFavorite])],
  controllers: [ListingFavoritesController],
  providers: [ListingFavoritesService],
  exports: [ListingFavoritesService],
})
export class ListingFavoritesModule {}
