import { IsUUID, IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateLeadDto {
  @IsUUID()
  listingId: string;

  @IsOptional()
  @IsUUID()
  fromUserId?: string | null;

  @IsString()
  name: string;

  @IsOptional()
  @IsEmail()
  email?: string | null;

  @IsOptional()
  @IsString()
  phone?: string | null;

  @IsString()
  message: string;
}
