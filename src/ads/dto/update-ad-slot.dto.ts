import {
  IsString,
  IsOptional,
  IsArray,
  IsInt,
  MaxLength,
  ValidateNested,
  Min,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AdSlotTabDto } from './ad-slot-tab.dto';

export class UpdateAdSlotDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  key?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  label?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ad_slot', 'card'])
  adUbication?: 'ad_slot' | 'card';

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AdSlotTabDto)
  tabs?: AdSlotTabDto[];

  @IsOptional()
  @IsInt()
  @Min(500)
  durationMs?: number;
}
