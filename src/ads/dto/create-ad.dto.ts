import {
  IsUUID,
  IsOptional,
  IsString,
  IsIn,
  IsBoolean,
  IsInt,
  IsNumber,
  IsUrl,
  Min,
  Max,
} from 'class-validator';

export class BaseAdPayloadDto {
  @IsString()
  slotKey: string;

  @IsString()
  tabKey: string;

  @IsOptional()
  @IsString()
  title?: string | null;

  @IsIn(['image', 'html', 'native'])
  type: 'image' | 'html' | 'native';

  @IsOptional()
  @IsUrl()
  imageUrl?: string | null;

  @IsOptional()
  @IsUrl()
  clickUrl?: string | null;

  @IsOptional()
  @IsString()
  htmlContent?: string | null;

  @IsOptional()
  nativePayload?: Record<string, any> | null;

  @IsOptional()
  @IsInt()
  @Min(500)
  durationMs?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  viewProbability?: number;

  @IsOptional()
  @IsUUID()
  companyId?: string | null;

  @IsOptional()
  @IsUUID()
  listingId?: string | null;

  @IsOptional()
  startAt?: string | Date | null;

  @IsOptional()
  endAt?: string | Date | null;
}

export class CreateAdDto extends BaseAdPayloadDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  orderIndex?: number;

  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected', 'active', 'paused', 'expired'])
  status?:
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'active'
    | 'paused'
    | 'expired';
}
