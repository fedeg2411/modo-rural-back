import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCategoryDto {
  @IsOptional()
  @IsUUID()
  parentId?: string | null;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  slug: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  name: string;

  @IsOptional()
  depth?: number;

  @IsOptional()
  @IsString()
  iconUrl?: string | null;
}
