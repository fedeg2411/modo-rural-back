import {
  Body,
  Controller,
  HttpCode,
  Post,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { SupabaseService } from '../supabase/supabase.service';

export class ForgotPasswordDto {
  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  emailAddress?: string;

  @IsString()
  @IsOptional()
  redirectTo?: string;

  @IsString()
  @IsOptional()
  redirectUrl?: string;
}

export class ResetPasswordDto {
  @IsString()
  token: string;

  @IsString()
  newPassword: string;
}

@Controller('auth')
export class PasswordRecoveryController {
  private readonly logger = new Logger(PasswordRecoveryController.name);

  constructor(private readonly supabase: SupabaseService) {}

  /**
   * POST /auth/forgot-password
   * Envía un email de recuperación al usuario
   * Usa la API REST de Supabase directamente (más confiable que SDK)
   */
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    // Aceptar email o emailAddress
    const email = dto.email || dto.emailAddress;

    if (!email) {
      throw new BadRequestException('Email es requerido');
    }

    // Aceptar redirectTo o redirectUrl
    const redirectUrl =
      dto.redirectTo ||
      dto.redirectUrl ||
      `${process.env.FRONTEND_URL}/reset-password`;

    try {
      this.logger.log(
        `[FORGOT-PASSWORD] Iniciando recuperación para: ${email}`,
      );
      this.logger.log(
        `[FORGOT-PASSWORD] URL: ${process.env.SUPABASE_URL}/auth/v1/recover`,
      );
      this.logger.log(`[FORGOT-PASSWORD] Redirect URL: ${redirectUrl}`);
      this.logger.log(
        `[FORGOT-PASSWORD] Has API Key: ${!!process.env.SUPABASE_ANON_KEY}`,
      );
      this.logger.log(
        `[FORGOT-PASSWORD] API Key Length: ${process.env.SUPABASE_ANON_KEY?.length || 0}`,
      );
      this.logger.log(
        `[FORGOT-PASSWORD] API Key First 20 chars: ${process.env.SUPABASE_ANON_KEY?.substring(0, 20) || 'MISSING'}`,
      );

      const body = JSON.stringify({ email: email });
      this.logger.log(`[FORGOT-PASSWORD] Request body: ${body}`);

      const response = await fetch(
        `${process.env.SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectUrl)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: process.env.SUPABASE_ANON_KEY,
          },
          body: body,
        },
      );

      this.logger.log(`[FORGOT-PASSWORD] Response status: ${response.status}`);

      const data = await response.json();

      this.logger.debug(
        `[FORGOT-PASSWORD] Response data:`,
        JSON.stringify(data),
      );

      if (!response.ok) {
        this.logger.error(`[FORGOT-PASSWORD] Error for ${email}:`, {
          status: response.status,
          statusText: response.statusText,
          error_code: data?.error_code,
          msg: data?.msg,
          error_id: data?.error_id,
          error_description: data?.error_description,
          message: data?.message,
          fullError: JSON.stringify(data),
        });
        // No revelar si el email existe (seguridad)
        return {
          message:
            'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
          success: true,
        };
      }

      this.logger.log(
        `[FORGOT-PASSWORD] ✅ Email sent successfully to ${email}`,
      );
      return {
        message:
          'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        success: true,
      };
    } catch (error: any) {
      this.logger.error(`[FORGOT-PASSWORD] 💥 Exception caught:`, {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
        code: error?.code,
        fullError: JSON.stringify(error),
      });
      // Por seguridad, devolver el mismo mensaje
      return {
        message:
          'Si el email existe en nuestro sistema, recibirás un enlace de recuperación',
        success: true,
      };
    }
  }

  /**
   * POST /auth/reset-password
   * Reestablece la contraseña usando el token de recuperación
   * Llamadas a API REST de Supabase (más estable que SDK)
   */
  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    if (!dto.token || !dto.newPassword) {
      throw new BadRequestException('Token y newPassword son requeridos');
    }

    if (dto.newPassword.length < 8) {
      throw new BadRequestException(
        'La contraseña debe tener al menos 8 caracteres',
      );
    }

    try {
      this.logger.log(`[RESET-PASSWORD] Iniciando reset de contraseña`);
      this.logger.log(
        `[RESET-PASSWORD] Token length: ${dto.token?.length || 0}`,
      );
      this.logger.log(
        `[RESET-PASSWORD] Token first 20 chars: ${dto.token?.substring(0, 20)}`,
      );
      this.logger.log(
        `[RESET-PASSWORD] URL: ${process.env.SUPABASE_URL}/auth/v1/user`,
      );

      // Usar el token para actualizar la contraseña en Supabase
      const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${dto.token}`,
          apikey: process.env.SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          password: dto.newPassword,
        }),
      });

      this.logger.log(`[RESET-PASSWORD] Response status: ${response.status}`);

      if (!response.ok) {
        const error = await response.json();
        this.logger.error(`[RESET-PASSWORD] 💥 Error:`, {
          status: response.status,
          statusText: response.statusText,
          error_description: error?.error_description,
          message: error?.message,
          fullError: JSON.stringify(error),
        });
        throw new BadRequestException(
          error?.error_description ||
            error?.message ||
            'Token expirado o inválido',
        );
      }

      const user = await response.json();
      this.logger.log(`[RESET-PASSWORD] ✅ Success for user:`, {
        id: user?.id,
        email: user?.email,
      });

      return {
        message: 'Contraseña reestablecida exitosamente',
        success: true,
        user: {
          id: user?.id,
          email: user?.email,
        },
      };
    } catch (error: any) {
      this.logger.error(`[RESET-PASSWORD] 💥 Exception caught:`, {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
        code: error?.code,
        response: error?.response,
        fullError: JSON.stringify(error),
      });

      if (error instanceof BadRequestException) throw error;

      throw new BadRequestException(
        error?.message ||
          'Error al reestablecer contraseña. Intenta de nuevo o solicita un nuevo enlace.',
      );
    }
  }
}
