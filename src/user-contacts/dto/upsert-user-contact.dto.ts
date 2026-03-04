import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class UpsertUserContactDto {
  @IsUUID()
  contactUserId: string;

  @IsOptional()
  labels?: any;

  @IsOptional()
  @IsBoolean()
  isBlocked?: boolean;
}
