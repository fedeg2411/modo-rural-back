import { PartialType } from '@nestjs/mapped-types';
import { CreateListingFinancingDto } from './create-listing-financing.dto';

export class UpdateListingFinancingDto extends PartialType(
  CreateListingFinancingDto,
) {}
