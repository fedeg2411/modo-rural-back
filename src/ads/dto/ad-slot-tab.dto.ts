import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class AdSlotTabDto {
  @IsString()
  @MaxLength(100)
  key: string;

  @IsString()
  @MaxLength(200)
  label: string;

  @IsOptional()
  @IsInt()
  width_pct?: number;

  @IsOptional()
  @IsInt()
  height_pct?: number;

  @IsOptional()
  @IsInt()
  order?: number;
}
