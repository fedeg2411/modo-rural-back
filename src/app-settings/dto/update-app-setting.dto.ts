import { IsString, IsOptional } from 'class-validator';

export class UpdateAppSettingDto {
  @IsString()
  @IsOptional()
  value?: string;
}
