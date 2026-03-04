import { PartialType } from '@nestjs/mapped-types';
import { CreateListingPriceDto } from './create-listing-price.dto';

export class UpdateListingPriceDto extends PartialType(CreateListingPriceDto) {}
