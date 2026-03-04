import { IsISO8601 } from 'class-validator';

export class SetRoleChangeRequestExpirationDto {
  @IsISO8601()
  expiresAt: string;
}
