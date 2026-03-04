import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleChangeRequest } from '../entities/role-change-request.entity';
import { RoleLimit } from '../entities/role-limit.entity';
import { CreateRoleChangeRequestDto } from './dto/create-role-change-request.dto';
import { UsersService } from '../users/users.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class RoleChangeRequestsService {
  constructor(
    @InjectRepository(RoleChangeRequest)
    private readonly repo: Repository<RoleChangeRequest>,
    @InjectRepository(RoleLimit)
    private readonly roleLimitRepo: Repository<RoleLimit>,
    private readonly usersService: UsersService,
    private readonly emailService: EmailService,
  ) {}

  private readonly expirationBatchSize = 200;

  async create(userAuthId: string, dto: CreateRoleChangeRequestDto) {
    const role = await this.roleLimitRepo.findOne({
      where: { role: dto.requestedRole },
    });
    if (!role) {
      throw new BadRequestException('El rol solicitado no existe');
    }

    const existing = await this.repo.findOne({ where: { userAuthId } });
    if (existing) {
      if (existing.status === 'pending') {
        throw new BadRequestException(
          'Ya existe una solicitud pendiente para este usuario',
        );
      }
      existing.requestedRole = dto.requestedRole as any;
      existing.email = dto.email;
      existing.phone = dto.phone ?? null;
      existing.message = dto.message ?? null;
      existing.status = 'pending';
      existing.processedAt = null;
      return this.repo.save(existing);
    }

    const entity = this.repo.create({
      userAuthId,
      requestedRole: dto.requestedRole as any,
      email: dto.email,
      phone: dto.phone ?? null,
      message: dto.message ?? null,
    });
    return this.repo.save(entity);
  }

  async findMine(userAuthId: string) {
    return this.repo.findOne({ where: { userAuthId } });
  }

  async findAll(
    actorAuthUserId: string,
    opts: { status?: string; page?: number; limit?: number },
  ) {
    await this.ensureAdmin(actorAuthUserId);
    const page = Math.max(1, opts.page ?? 1);
    const limit = Math.min(100, Math.max(1, opts.limit ?? 20));

    const qb = this.repo.createQueryBuilder('r');
    if (opts.status) {
      qb.where('r.status = :status', { status: opts.status });
    }
    qb.orderBy('r.createdAt', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(actorAuthUserId: string, id: string) {
    await this.ensureAdmin(actorAuthUserId);
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');
    return request;
  }

  async approve(actorAuthUserId: string, id: string) {
    await this.ensureAdmin(actorAuthUserId);
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');
    if (request.status === 'rejected') {
      throw new BadRequestException('La solicitud ya fue cancelada');
    }

    // Obtener información del rol para enviar en el email
    const roleLimit = await this.roleLimitRepo.findOne({
      where: { role: request.requestedRole },
    });
    if (!roleLimit) throw new NotFoundException('Rol no encontrado');

    await this.usersService.setUserRoleLimit(
      actorAuthUserId,
      request.userAuthId,
      request.requestedRole,
    );

    request.status = 'approved';
    request.processedAt = new Date();
    const savedRequest = await this.repo.save(request);

    // Enviar email de confirmación
    try {
      const emailHtml = this.generateApprovalEmail(roleLimit);
      await this.emailService.sendEmail({
        target: 'notificaciones',
        to: request.email,
        subject: '¡Tu solicitud de cambio de plan ha sido aprobada! 🎉',
        html: emailHtml,
      });
    } catch (error) {
      console.error('Error sending approval email:', error);
      // No lanzar error si falla el envío de email, la aprobación ya se guardó
    }

    return savedRequest;
  }

  async reject(actorAuthUserId: string, id: string) {
    await this.ensureAdmin(actorAuthUserId);
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');
    if (request.status === 'rejected') {
      throw new BadRequestException('La solicitud ya fue cancelada');
    }

    request.status = 'rejected';
    request.processedAt = new Date();
    return this.repo.save(request);
  }

  async countPending(actorAuthUserId: string) {
    await this.ensureAdmin(actorAuthUserId);
    const count = await this.repo.count({ where: { status: 'pending' } });
    return { count };
  }

  async cancelAndRevert(actorAuthUserId: string, id: string) {
    await this.ensureAdmin(actorAuthUserId);
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');

    if (request.status === 'rejected') {
      throw new BadRequestException('La solicitud ya fue cancelada');
    }

    await this.usersService.setUserRoleLimit(
      actorAuthUserId,
      request.userAuthId,
      'usuario',
    );

    request.status = 'rejected';
    request.processedAt = new Date();
    return this.repo.save(request);
  }

  async changeRequestedRole(
    actorAuthUserId: string,
    id: string,
    role: string,
  ) {
    await this.ensureAdmin(actorAuthUserId);

    const roleLimit = await this.roleLimitRepo.findOne({ where: { role } });
    if (!roleLimit) throw new BadRequestException('El rol solicitado no existe');

    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');
    if (request.status === 'rejected') {
      throw new BadRequestException('La solicitud ya fue cancelada');
    }

    request.requestedRole = role as any;
    request.processedAt = null;
    return this.repo.save(request);
  }

  async setExpiration(
    actorAuthUserId: string,
    id: string,
    expiresAtIso: string,
  ) {
    await this.ensureAdmin(actorAuthUserId);
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new NotFoundException('Solicitud no encontrada');
    if (request.status === 'rejected') {
      throw new BadRequestException('La solicitud ya fue cancelada');
    }

    const expiresAt = new Date(expiresAtIso);
    if (Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException('expiresAt inválido');
    }
    if (expiresAt.getTime() <= Date.now()) {
      throw new BadRequestException('expiresAt debe ser una fecha futura');
    }

    request.expiresAt = expiresAt;
    return this.repo.save(request);
  }

  @Cron('0 10 * * *', { timeZone: 'America/Montevideo' })
  async sweepExpiredRequests() {
    try {
      const now = new Date();
      const expired = await this.repo
        .createQueryBuilder('r')
        .where('r.status = :status', { status: 'pending' })
        .andWhere('r.expiresAt IS NOT NULL')
        .andWhere('r.expiresAt <= :now', { now })
        .orderBy('r.expiresAt', 'ASC')
        .take(this.expirationBatchSize)
        .getMany();

      for (const request of expired) {
        try {
          await this.usersService.setUserRoleLimitSystem(
            request.userAuthId,
            'usuario',
          );
          request.status = 'rejected';
          request.processedAt = new Date();
          await this.repo.save(request);
        } catch (err: any) {
          console.error(
            `Error expirando solicitud ${request.id}:`,
            err?.message || err,
          );
        }
      }
    } catch (err: any) {
      console.error(
        'Error en el cron de expiración de solicitudes de rol:',
        err?.message || err,
      );
    }
  }

  private async ensureAdmin(authUserId: string) {
    const user = await this.usersService.findOne(authUserId);
    if (!user || user.role !== 'administrador') {
      throw new ForbiddenException('Solo administradores');
    }
  }

  private generateApprovalEmail(roleLimit: RoleLimit): string {
    const iconMap = {
      Shield: '🛡️',
      Crown: '👑',
      Star: '⭐',
      Zap: '⚡',
    };
    const icon = iconMap[roleLimit.iconName] || '✨';

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Plan Aprobado - ModoRural</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center;">
    <div style="max-width: 600px; width: 100%; margin: 20px; background: white; border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, ${roleLimit.primaryColor} 0%, ${roleLimit.primaryColor}dd 100%); padding: 40px 20px; text-align: center; color: white;">
            <div style="font-size: 60px; margin-bottom: 15px;">${icon}</div>
            <h1 style="margin: 0; font-size: 28px; font-weight: 600;">¡Felicidades!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Tu solicitud ha sido aprobada</p>
        </div>

        <!-- Content -->
        <div style="padding: 40px 30px;">
            <p style="margin: 0 0 20px 0; font-size: 16px; color: #333; line-height: 1.6;">
                Hola,
            </p>

            <p style="margin: 0 0 25px 0; font-size: 15px; color: #555; line-height: 1.6;">
                Te informamos que tu solicitud de cambio de plan ha sido <strong style="color: #2ecc71;">aprobada</strong>. ¡Tu nuevo plan ya está activo!
            </p>

            <!-- Plan Card -->
            <div style="background: linear-gradient(135deg, ${roleLimit.bgGradient}); border: 2px solid ${roleLimit.primaryColor}; border-radius: 8px; padding: 25px; margin-bottom: 30px; text-align: center;">
                <div style="font-size: 40px; margin-bottom: 10px;">${icon}</div>
                <h2 style="margin: 0 0 10px 0; font-size: 22px; font-weight: 600; color: #333; text-transform: capitalize;">
                    ${this.formatRoleName(roleLimit.role)}
                </h2>
                
                <!-- Plan Features -->
                <div style="background: white; border-radius: 6px; padding: 15px; margin-top: 15px; text-align: left; font-size: 14px; color: #555;">
                    <div style="margin: 8px 0; display: flex; align-items: center;">
                        <span style="color: ${roleLimit.primaryColor}; font-weight: bold; margin-right: 10px;">📋</span>
                        <span>Publicaciones: <strong>${roleLimit.maxListings}</strong></span>
                    </div>
                    <div style="margin: 8px 0; display: flex; align-items: center;">
                        <span style="color: ${roleLimit.primaryColor}; font-weight: bold; margin-right: 10px;">📸</span>
                        <span>Imágenes por anuncio: <strong>${roleLimit.maxMediaPerListing}</strong></span>
                    </div>
                    <div style="margin: 8px 0; display: flex; align-items: center;">
                        <span style="color: ${roleLimit.primaryColor}; font-weight: bold; margin-right: 10px;">💬</span>
                        <span>Solicitudes de contacto: <strong>Ilimitadas</strong></span>
                    </div>
                    ${roleLimit.whatsappListening ? '<div style="margin: 8px 0; display: flex; align-items: center;"><span style="color: #25D366; font-weight: bold; margin-right: 10px;">📱</span><span>Escucha de WhatsApp: <strong>Activada</strong></span></div>' : ''}
                    ${roleLimit.canVerifyListings ? '<div style="margin: 8px 0; display: flex; align-items: center;"><span style="color: ${roleLimit.primaryColor}; font-weight: bold; margin-right: 10px;">✓</span><span>Verificación de anuncios: <strong>Disponible</strong></span></div>' : ''}
                    ${roleLimit.price ? `<div style="margin: 12px 0 0 0; padding-top: 12px; border-top: 1px solid #eee; font-size: 13px;"><span>Precio: <strong style="font-size: 16px; color: ${roleLimit.primaryColor};">$${roleLimit.price}</strong></span></div>` : '<div style="margin: 12px 0 0 0; padding-top: 12px; border-top: 1px solid #eee; font-size: 13px;"><span>Plan: <strong style="color: ${roleLimit.primaryColor};">Gratuito</strong></span></div>'}
                </div>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin-bottom: 30px;">
                <a href="https://modorural.com/mi-cuenta" style="display: inline-block; background: linear-gradient(135deg, ${roleLimit.primaryColor} 0%, ${roleLimit.primaryColor}dd 100%); color: white; padding: 12px 40px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 15px; transition: transform 0.2s; box-shadow: 0 4px 15px rgba(0,0,0,0.2);">
                    Ir a mi Perfil
                </a>
            </div>

            <!-- Footer Info -->
            <div style="background: #f8f9fa; border-radius: 6px; padding: 15px; margin-top: 25px; font-size: 13px; color: #666; line-height: 1.6;">
                <p style="margin: 0 0 10px 0; font-weight: 600;">¿Preguntas?</p>
                <p style="margin: 0;">Si tienes dudas sobre tu nuevo plan, no dudes en contactarnos. Estamos aquí para ayudarte.</p>
            </div>

            <p style="margin: 25px 0 0 0; font-size: 14px; color: #999; text-align: center;">
                © 2025 ModoRural. Todos los derechos reservados.
            </p>
        </div>

        <!-- Divider -->
        <div style="height: 4px; background: linear-gradient(90deg, ${roleLimit.primaryColor} 0%, transparent 100%);"></div>
    </div>
</body>
</html>
    `;
  }

  private formatRoleName(role: string): string {
    return role
      .replace(/_/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
