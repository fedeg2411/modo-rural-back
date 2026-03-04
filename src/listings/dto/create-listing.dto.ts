import {
  IsUUID,
  IsString,
  IsOptional,
  IsInt,
  IsBoolean,
  MaxLength,
  MinLength,
  Allow,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateListingDto {
  @IsOptional()
  @IsUUID()
  @Transform(
    ({ value, obj }) => value ?? obj?.company_id ?? obj?.companyId ?? undefined,
  )
  companyId?: string;

  // accept snake_case alias to avoid forbidNonWhitelisted errors from frontend
  @Allow()
  company_id?: any;

  @IsOptional()
  @IsUUID()
  @Transform(
    ({ value, obj }) => value ?? obj?.user_id ?? obj?.userId ?? undefined,
  )
  userId?: string;

  @Allow()
  user_id?: any;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  year?: number;

  @IsOptional()
  @IsInt()
  hours?: number;

  @IsOptional()
  @IsString()
  condition?: string; // 'Nuevo' | 'Usado'

  @IsOptional()
  @IsString()
  locationCity?: string;

  @IsOptional()
  @IsString()
  locationProvince?: string;

  @IsOptional()
  @IsString()
  locationCountryCode?: string;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // WhatsApp number (opcional)
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  // Permitir snake_case desde el frontend
  @Allow()
  whatsapp_number?: any;

  // isApproved is managed by admins; allow optional in DTO but will be enforced in service
  @IsOptional()
  @IsBoolean()
  isApproved?: boolean;
}
