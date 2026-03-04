import { IsString, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';

export class CreateRoleLimitDto {
  @IsString()
  role: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxListings?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxContactRequests?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxMediaPerListing?: number;

  @IsOptional()
  @IsBoolean()
  canVerifyListings?: boolean;

  @IsOptional()
  @IsBoolean()
  whatsappListening?: boolean;

  @IsOptional()
  @IsBoolean()
  canAccessAdmin?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxAdsRequests?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  maxAdsActive?: number;

  @IsOptional()
  @IsString()
  iconName?: string;

  @IsOptional()
  @IsString()
  primaryColor?: string;

  @IsOptional()
  @IsString()
  bgGradient?: string;

  @IsOptional()
  @IsString()
  borderColor?: string;

  @IsOptional()
  @IsInt()
  depth?: number;

  @IsOptional()
  price?: number;
}
