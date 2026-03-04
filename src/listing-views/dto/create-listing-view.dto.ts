import { IsUUID, IsNotEmpty } from 'class-validator';

export class CreateListingViewDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsUUID()
  @IsNotEmpty()
  listingId: string;
}
