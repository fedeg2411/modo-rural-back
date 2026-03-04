import {
  IsString,
  IsArray,
  IsOptional,
  IsInt,
  IsNumber,
  Min,
  Max,
  ValidateNested,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAdminAdTabDto {
  @IsString()
  tabKey: string;

  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsString()
  imagePath?: string;

  @IsString()
  clickUrl: string;
}

export class UpdateAdminAdDto {
  @IsOptional()
  @IsString()
  slotKey?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAdminAdTabDto)
  tabs?: UpdateAdminAdTabDto[];

  @IsOptional()
  @IsInt()
  @Min(100)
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
  @IsBoolean()
  isActive?: boolean;
}
