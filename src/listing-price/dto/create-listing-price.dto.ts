import {
  IsUUID,
  IsIn,
  IsNumber,
  IsOptional,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

export class CreateListingPriceDto {
  @IsUUID()
  listingId: string;

  @IsIn(['USD', 'ARS', 'UYU'])
  currency: 'USD' | 'ARS' | 'UYU';

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsBoolean()
  includesTax?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercent?: number;
}
