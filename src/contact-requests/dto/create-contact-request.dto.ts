import {
  IsOptional,
  IsString,
  IsUUID,
  IsIn,
  IsPhoneNumber,
} from 'class-validator';

export class CreateContactRequestDto {
  @IsUUID()
  listingId: string;

  @IsOptional()
  @IsUUID()
  requesterUserId?: string;

  @IsOptional()
  @IsString()
  requesterName?: string;

  @IsString()
  requesterPhone: string; // not enforcing region here; validate format upstream

  @IsOptional()
  @IsString()
  message?: string;
}
