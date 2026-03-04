import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Patch,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { EmailService } from './email.service';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  /**
   * Enviar email con HTML personalizado desde el frontend
   * @param target - Tipo de correo: 'notificaciones', 'ventas', 'usuarios'
   * @param to - Destinatarios (email o array de emails)
   * @param subject - Asunto del correo
   * @param html - Contenido HTML personalizado con estilos en línea
   */
  @Post('send')
  @UseGuards(SupabaseAuthGuard)
  async sendEmail(
    @Req() req: any,
    @Body()
    payload: {
      target: 'notificaciones' | 'ventas' | 'usuarios';
      to: string | string[];
      subject: string;
      html: string;
      cc?: string[];
      bcc?: string[];
    },
  ) {
    const authUserId = req.user?.sub as string;
    if (!authUserId) {
      throw new BadRequestException('Authentication required');
    }

    return this.emailService.sendEmail({
      target: payload.target,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      cc: payload.cc,
      bcc: payload.bcc,
    });
  }

  /**
   * Obtener lista de targets disponibles
   */
  @Get('targets')
  @UseGuards(SupabaseAuthGuard)
  getAvailableTargets() {
    return { targets: this.emailService.getAvailableTargets() };
  }

  /**
   * Verificar conexión a un SMTP específico
   */
  @Get('verify/:target')
  @UseGuards(SupabaseAuthGuard)
  async verifyConnection(@Param('target') target: string) {
    return this.emailService.verifyConnection(target);
  }

  /**
   * Verificar todas las conexiones SMTP
   */
  @Get('verify')
  @UseGuards(SupabaseAuthGuard)
  async verifyAllConnections() {
    return this.emailService.verifyAllConnections();
  }

  /**
   * Recargar configuraciones SMTP desde el archivo (admin only)
   */
  @Patch('reload-config')
  async reloadConfigurations() {
    return this.emailService.reloadConfigurations();
  }
}
