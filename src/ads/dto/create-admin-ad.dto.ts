import {
  IsString,
  IsArray,
  IsOptional,
  IsInt,
  Min,
  Max,
  ValidateNested,
  IsUUID,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAdminAdTabDto {
  @IsString()
  tabKey: string;

  @IsString()
  imageUrl: string;

  @IsString()
  clickUrl: string;
}

export class CreateAdminAdDto {
  @IsString()
  slotKey: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAdminAdTabDto)
  tabs: CreateAdminAdTabDto[];

  @IsOptional()
  @IsInt()
  @Min(100)
  durationMs?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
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
