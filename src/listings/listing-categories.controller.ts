import { Controller, Post, Body, Get, Param, Delete } from '@nestjs/common';
import { ListingCategoriesService } from './listing-categories.service';

@Controller('listing-categories')
export class ListingCategoriesController {
  constructor(private readonly service: ListingCategoriesService) {}

  @Post()
  create(@Body() body: { listingId: string; categoryId: string }) {
    return this.service.create(body.listingId, body.categoryId);
  }

  @Get('listing/:listingId')
  findByListing(@Param('listingId') listingId: string) {
    return this.service.findByListing(listingId);
  }

  @Delete(':listingId/:categoryId')
  remove(
    @Param('listingId') listingId: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.service.remove(listingId, categoryId);
  }
}
