import { IsUUID, IsNotEmpty } from 'class-validator';

export class CreateListingFavoriteDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsUUID()
  @IsNotEmpty()
  listingId: string;
}
