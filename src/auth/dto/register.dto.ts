import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsNotEmpty,
  Allow,
  ValidateIf,
  IsOptional,
} from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * Valida y formatea un número de teléfono uruguayo
 * Acepta formatos variados y los convierte a +598 + 9 dígitos
 * Soporta: +598912345678, 598912345678, 912345678, 0912345678, +598 9 1234 5678, etc.
 */
function formatUruguayPhoneNumber(phone: string): string {
  if (!phone || typeof phone !== 'string') {
    return '';
  }

  // Eliminar espacios, guiones, paréntesis y caracteres especiales
  let cleaned = phone.replace(/[\s\-()\.]/g, '');

  // Eliminar '+' al inicio si existe
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }

  // Eliminar código de país 598 si está al inicio
  if (cleaned.startsWith('598')) {
    cleaned = cleaned.substring(3);
  }

  // Eliminar '0' al inicio si existe (formato local)
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  return cleaned;
}

function validateUruguayPhone(phone: string): boolean {
  const cleaned = formatUruguayPhoneNumber(phone);

  // Validar que tenga exactamente 9 dígitos
  if (!/^\d{9}$/.test(cleaned)) {
    return false;
  }

  // Validar que comience con 9 (celular) o 2 (fijo Montevideo) o 4 (fijo interior)
  const firstDigit = cleaned.charAt(0);
  if (!['2', '4', '9'].includes(firstDigit)) {
    return false;
  }

  return true;
}

export class RegisterDto {
  @IsEmail(
    {},
    { message: 'El email debe ser válido (ej: usuario@example.com)' },
  )
  @IsNotEmpty({ message: 'El email es obligatorio' })
  email: string;

  @IsString({ message: 'La contraseña debe ser texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(128, { message: 'La contraseña no puede exceder 128 caracteres' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;

  @IsString({ message: 'El nombre debe ser texto' })
  @MaxLength(200, { message: 'El nombre no puede exceder 200 caracteres' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  name: string;

  @IsString({ message: 'El apellido debe ser texto' })
  @MaxLength(200, { message: 'El apellido no puede exceder 200 caracteres' })
  @Transform(
    ({ value, obj }) => value ?? obj.last_name ?? obj.lastName ?? undefined,
  )
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  lastName: string;

  // Accept snake_case alias to avoid 400 with forbidNonWhitelisted
  @Allow()
  last_name?: string;

  @IsString({ message: 'La ubicación debe ser texto' })
  @MaxLength(200, { message: 'La ubicación no puede exceder 200 caracteres' })
  @IsNotEmpty({ message: 'La ubicación es obligatoria' })
  location: string;

  @IsString({ message: 'El teléfono debe ser texto' })
  @IsNotEmpty({ message: 'El teléfono es obligatorio' })
  @ValidateIf(
    (o) => {
      // Valida el formato del teléfono
      return !validateUruguayPhone(o.phone);
    },
    {
      message:
        'El teléfono debe ser un número uruguayo válido. Formatos aceptados: +598912345678, 912345678, 0912345678, 598 9 1234 5678',
    },
  )
  @Transform(({ value }) => {
    // Formatea automáticamente el número
    if (!value) return value;
    const cleaned = formatUruguayPhoneNumber(value);
    if (!validateUruguayPhone(value)) {
      return value; // Retorna sin formatar para que la validación lo rechace
    }
    return `+598${cleaned}`;
  })
  phone: string;

  // If true, server will send Supabase invite email instead of immediate confirmation
  @Transform(({ value, obj }) => {
    const v = value ?? obj.send_email ?? obj.sendEmail;
    if (v === undefined || v === null) return undefined;
    const s = String(v).toLowerCase();
    return s === 'true' || s === '1';
  })
  sendEmail?: boolean;

  // Accept snake_case alias to avoid 400 with forbidNonWhitelisted
  @Allow()
  send_email?: boolean | string;

  // Redirect URL for Supabase email confirmation/invite links
  @Transform(({ value, obj }) => value ?? obj.email_redirect_to ?? undefined)
  @IsOptional()
  @IsString({ message: 'emailRedirectTo debe ser un string si se proporciona' })
  emailRedirectTo?: string;

  // Accept snake_case alias to avoid 400 with forbidNonWhitelisted
  @Allow()
  email_redirect_to?: string;
}
