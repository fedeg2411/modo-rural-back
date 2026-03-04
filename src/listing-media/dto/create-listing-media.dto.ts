import { IsUUID, IsString, IsIn, IsOptional, IsInt } from 'class-validator';

export class CreateListingMediaDto {
  @IsUUID()
  listingId: string;

  @IsString()
  url: string;

  @IsIn(['image', 'video'])
  kind: 'image' | 'video';

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
