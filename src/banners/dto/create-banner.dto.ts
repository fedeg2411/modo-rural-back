import { IsIn, IsString, IsUrl, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBannerDto {
  @IsString()
  @IsUrl({ require_tld: false })
  url: string;

  @IsIn(['ancho', 'corto', 'mobile'])
  size: 'ancho' | 'corto' | 'mobile';

  @IsOptional()
  @IsInt()
  @Min(100)
  durationMs?: number;
}
