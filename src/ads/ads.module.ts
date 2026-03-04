import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdsService } from './ads.service';
import { AdsController } from './ads.controller';
import { AdSlotsService } from './ad-slots.service';
import { AdSlotsController } from './ad-slots.controller';
import { StorageService } from './storage.service';
import { Ad } from '../entities/ad.entity';
import { AdSlot } from '../entities/ad-slot.entity';
import { AdSlotAd } from '../entities/ad-slot-ad.entity';
import { User } from '../entities/user.entity';
import { Company } from '../entities/company.entity';
import { Listing } from '../entities/listing.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ad, AdSlot, AdSlotAd, User, Company, Listing]),
  ],
  controllers: [AdsController, AdSlotsController],
  providers: [AdsService, AdSlotsService, StorageService],
  exports: [AdsService, AdSlotsService, StorageService],
})
export class AdsModule {}
