import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
} from '@nestjs/common';
import { ListingFinancingService } from './listing-financing.service';
import { CreateListingFinancingDto } from './dto/create-listing-financing.dto';
import { UpdateListingFinancingDto } from './dto/update-listing-financing.dto';

@Controller('listing-financing')
export class ListingFinancingController {
  constructor(private readonly service: ListingFinancingService) {}

  @Post()
  create(@Body() dto: CreateListingFinancingDto) {
    return this.service.create(dto);
  }

  @Get('listing/:listingId')
  getByListing(@Param('listingId') listingId: string) {
    return this.service.findByListing(listingId);
  }

  @Patch('listing/:listingId')
  update(
    @Param('listingId') listingId: string,
    @Body() dto: UpdateListingFinancingDto,
  ) {
    return this.service.updateByListing(listingId, dto);
  }

  @Delete('listing/:listingId')
  remove(@Param('listingId') listingId: string) {
    return this.service.removeByListing(listingId);
  }
}
