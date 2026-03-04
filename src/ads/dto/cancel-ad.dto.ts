import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CancelAdDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
