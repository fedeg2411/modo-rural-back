import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListingFinancing } from '../entities/listing-financing.entity';
import { ListingFinancingService } from './listing-financing.service';
import { ListingFinancingController } from './listing-financing.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ListingFinancing])],
  controllers: [ListingFinancingController],
  providers: [ListingFinancingService],
  exports: [ListingFinancingService],
})
export class ListingFinancingModule {}
