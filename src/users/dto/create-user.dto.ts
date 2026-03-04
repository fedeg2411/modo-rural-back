import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  passwordHash: string; // store hashed password

  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  // Accept both lastName and last_name from payload
  @IsOptional()
  @IsString()
  @MaxLength(200)
  @Transform(
    ({ value, obj }) => value ?? obj.last_name ?? obj.lastName ?? undefined,
  )
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  @IsOptional()
  @IsString()
  role?: 'nolog' | 'usuario' | 'compania' | 'administrador';
}
