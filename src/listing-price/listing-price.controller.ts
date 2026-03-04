import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
} from '@nestjs/common';
import { ListingPriceService } from './listing-price.service';
import { CreateListingPriceDto } from './dto/create-listing-price.dto';
import { UpdateListingPriceDto } from './dto/update-listing-price.dto';

@Controller('listing-price')
export class ListingPriceController {
  constructor(private readonly service: ListingPriceService) {}

  @Post()
  create(@Body() dto: CreateListingPriceDto) {
    return this.service.create(dto);
  }

  @Get('listing/:listingId')
  byListing(@Param('listingId') listingId: string) {
    return this.service.findByListing(listingId);
  }

  @Get('listing/:listingId/current')
  current(@Param('listingId') listingId: string) {
    return this.service.currentForListing(listingId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateListingPriceDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
