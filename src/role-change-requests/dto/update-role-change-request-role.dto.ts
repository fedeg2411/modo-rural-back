import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateRoleChangeRequestRoleDto {
  @IsString()
  @MinLength(3)
  @MaxLength(64)
  role: string;
}
