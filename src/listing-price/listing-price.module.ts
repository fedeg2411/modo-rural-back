import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingPrice } from '../entities/listing-price.entity';
import { ListingPriceService } from './listing-price.service';
import { ListingPriceController } from './listing-price.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ListingPrice])],
  controllers: [ListingPriceController],
  providers: [ListingPriceService],
  exports: [ListingPriceService],
})
export class ListingPriceModule {}
