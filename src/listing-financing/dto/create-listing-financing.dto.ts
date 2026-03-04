import {
  IsUUID,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsString,
} from 'class-validator';

export class CreateListingFinancingDto {
  @IsUUID()
  listingId: string;

  @IsOptional()
  @IsString()
  term?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  financingMonths?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  downPaymentPercent?: number;

  @IsOptional()
  @IsBoolean()
  acceptTradeIn?: boolean;

  @IsOptional()
  @IsBoolean()
  immediateDelivery?: boolean;

  @IsOptional()
  @IsBoolean()
  shippingIncludedNationwide?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  shippingIncludedKm?: number;

  @IsOptional()
  @IsBoolean()
  bankFinancing?: boolean;

  @IsOptional()
  @IsBoolean()
  pledgeLoan?: boolean;

  @IsOptional()
  @IsBoolean()
  leasingCompanies?: boolean;
}
