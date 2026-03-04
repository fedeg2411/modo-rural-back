import { IsString, IsNotEmpty } from 'class-validator';

export class CreateAppSettingDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}
