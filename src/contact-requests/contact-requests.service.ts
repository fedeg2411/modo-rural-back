import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactRequest } from '../entities/contact-request.entity';
import { CreateContactRequestDto } from './dto/create-contact-request.dto';
import { UpdateContactRequestDto } from './dto/update-contact-request.dto';
import { Listing } from '../entities/listing.entity';
import { EmailService } from '../email/email.service';
import { User } from '../entities/user.entity';
import { UserContactsService } from '../user-contacts/user-contacts.service';
import { ConversationsService } from '../conversations/conversations.service';

@Injectable()
export class ContactRequestsService {
  constructor(
    @InjectRepository(ContactRequest)
    private readonly repo: Repository<ContactRequest>,
    @InjectRepository(Listing) private readonly listings: Repository<Listing>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly emailService: EmailService,
    private readonly userContacts: UserContactsService,
    private readonly conversations: ConversationsService,
  ) {}

  private resolveEmailTarget(): 'notificaciones' | 'ventas' | 'usuarios' {
    const available = this.emailService.getAvailableTargets();
    if (available.includes('notificaciones')) return 'notificaciones';
    if (available.includes('usuarios')) return 'usuarios';
    if (available.includes('ventas')) return 'ventas';
    if (!available.length) {
      throw new BadRequestException(
        'No hay targets SMTP configurados para notificaciones',
      );
    }
    return available[0] as 'notificaciones' | 'ventas' | 'usuarios';
  }

  private renderEmailLayout(title: string, body: string) {
    return `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f5f7fa; padding: 32px 16px; color: #1f2937;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 0; box-shadow: 0 4px 20px rgba(73, 108, 97, 0.1); overflow: hidden;">
          <!-- Header con logo -->
          <div style="background: linear-gradient(135deg, #496C61 0%, #5a8073 100%); padding: 24px 0; text-align: center;">
            <img src="https://modorural.com/logo.png" alt="ModoRural" style="max-width: 140px; height: auto; margin: 0 auto; display: block;" />
          </div>
          <!-- Contenido principal -->
          <div style="padding: 32px 24px;">
            <h2 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 700; color: #496C61;">${title}</h2>
            <div style="margin-top: 16px; line-height: 1.7; font-size: 15px; color: #1f2937;">
              ${body}
            </div>
          </div>
          <!-- Footer -->
          <div style="background: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 12px 0; font-size: 13px; color: #6b7280;">© 2025 ModoRural. Todos los derechos reservados.</p>
            <p style="margin: 0; font-size: 12px; color: #9ca3af;">Este correo fue enviado desde ModoRural.</p>
          </div>
        </div>
      </div>
    `;
  }

  async create(dto: CreateContactRequestDto, authUserId?: string) {
    if (!authUserId) {
      throw new BadRequestException('Usuario no autenticado');
    }

    const listing = await this.listings.findOne({ where: { id: dto.listingId } });
    if (!listing) throw new NotFoundException('Listing no encontrado');
    if (listing.userId === authUserId) {
      throw new BadRequestException('No puedes contactarte a ti mismo');
    }

    const entity = this.repo.create({
      listingId: dto.listingId,
      requesterUserId: authUserId,
      requesterName: dto.requesterName || null,
      requesterPhone: dto.requesterPhone,
      message: dto.message || null,
      status: 'accepted',
      actedByUserId: listing.userId,
      actedAt: new Date(),
    });

    let saved: ContactRequest | null = null;
    try {
      saved = await this.repo.save(entity);
    } catch (e: any) {
      if (e.code !== '23505') {
        throw new BadRequestException(e.message);
      }
      // Si ya existe una solicitud, reutilizarla
      saved = await this.repo.findOne({
        where: { listingId: dto.listingId, requesterUserId: authUserId },
      });
      if (!saved) throw new ConflictException('Ya existe un contacto con este listing');
    }

    await this.userContacts.upsert(authUserId, {
      contactUserId: listing.userId,
    });
    await this.userContacts.upsert(listing.userId, {
      contactUserId: authUserId,
    });

    const { conversationId } = await this.conversations.ensureDm(
      authUserId,
      listing.userId,
      dto.listingId,
    );

    this.notifyAcceptance(saved).catch((err) =>
      console.error(
        `No se pudo enviar la notificación automática ${saved?.id}:`,
        err?.message || err,
      ),
    );

    return { request: saved, conversationId };
  }

  private async loadWithListing(contactRequest: ContactRequest) {
    if (contactRequest.listing && contactRequest.listing.user)
      return contactRequest;
    return this.repo.findOne({
      where: { id: contactRequest.id },
      relations: ['listing', 'listing.user'],
    });
  }

  private buildPersonName(user?: User | null) {
    if (!user) return null;
    const full = [user.name, user.lastName].filter(Boolean).join(' ').trim();
    return full || user.name || null;
  }

  private async getRequesterUser(contactRequest: ContactRequest) {
    if (!contactRequest.requesterUserId) return null;
    return this.users.findOne({
      where: { authUserId: contactRequest.requesterUserId },
    });
  }

  private async notifyAcceptance(contactRequest: ContactRequest) {
    const hydrated = await this.loadWithListing(contactRequest);
    if (!hydrated?.listing) return;
    const requester = await this.getRequesterUser(hydrated);
    if (!requester?.email) return;
    const ownerContact =
      hydrated.listing.whatsappNumber || hydrated.listing.user?.phone || null;

    const subject = `Solicitud aceptada: ${hydrated.listing.title}`;
    const html = this.buildAcceptanceEmail({
      listingTitle: hydrated.listing.title,
      ownerName: this.buildPersonName(hydrated.listing.user),
      requesterName: hydrated.requesterName || requester.name,
      ownerContact,
      message: hydrated.message,
    });

    try {
      await this.emailService.sendEmail({
        target: this.resolveEmailTarget(),
        to: requester.email,
        subject,
        html,
      });
    } catch (err: any) {
      console.error(
        `No se pudo enviar el correo de aceptación (${hydrated.id}):`,
        err?.message || err,
      );
    }
  }

  private async sendPendingReminder(contactRequest: ContactRequest) {
    const hydrated = await this.loadWithListing(contactRequest);
    if (!hydrated?.listing?.user?.email) return;
    const requester = await this.getRequesterUser(hydrated);

    const subject = `Recordatorio: solicitud pendiente en ${hydrated.listing.title}`;
    const html = this.buildReminderEmail({
      ownerName: this.buildPersonName(hydrated.listing.user),
      listingTitle: hydrated.listing.title,
      requesterName: hydrated.requesterName || requester?.name,
      requesterPhone: hydrated.requesterPhone,
      message: hydrated.message,
      createdAt: hydrated.createdAt,
    });

    await this.emailService.sendEmail({
      target: this.resolveEmailTarget(),
      to: hydrated.listing.user.email,
      subject,
      html,
    });
  }

  private buildAcceptanceEmail(opts: {
    listingTitle: string;
    ownerName?: string | null;
    requesterName?: string | null;
    ownerContact?: string | null;
    message?: string | null;
  }) {
    const requesterDisplay = opts.requesterName || 'Hola';
    const ownerDisplay = opts.ownerName || 'el anunciante';
    const intro = `<p style="margin:0 0 16px 0; color:#1f2937;">${requesterDisplay}, el usuario <strong style="color:#496C61;">${ownerDisplay}</strong> aceptó tu solicitud de contacto para el aviso <strong>"${opts.listingTitle}"</strong>.</p>`;
    const msg = opts.message
      ? `<div style="margin:16px 0; padding:14px 16px; background:#f0f4f3; border-left: 4px solid #496C61; border-radius:6px;"><div style="font-weight:600; color:#496C61; margin-bottom:8px; font-size:14px;">Mensaje que enviaste:</div><div style="white-space:pre-line; color:#1f2937; font-size:14px; line-height:1.6;">${opts.message}</div></div>`
      : '';
    const cta = `<div style="margin:24px 0; text-align:center;"><a href="https://modorural.com/mi-cuenta?tab=mensajes" style="display:inline-block; padding:12px 32px; background:#496C61; color:#ffffff; text-decoration:none; border-radius:8px; font-weight:600; font-size:15px; transition:background 0.3s ease;">Ir a mis mensajes</a></div>`;
    const footer = `<p style="margin:24px 0 0 0; color:#6b7280; font-size:14px; line-height:1.6;">Ya puedes chatear y coordinar directamente con el anunciante en tu bandeja de mensajes.</p>`;
    const body = `${intro}${msg}${cta}${footer}`;
    return this.renderEmailLayout('Solicitud de contacto aceptada', body);
  }

  private buildReminderEmail(opts: {
    ownerName?: string | null;
    listingTitle: string;
    requesterName?: string | null;
    requesterPhone: string;
    message?: string | null;
    createdAt: Date;
  }) {
    const ownerDisplay = opts.ownerName || 'Hola';
    const requesterDisplay = opts.requesterName || 'Un comprador interesado';
    const intro = `<p style="margin:0 0 16px 0; color:#1f2937;">${ownerDisplay}, tenés una solicitud de contacto pendiente hace más de 48 horas para <strong>"${opts.listingTitle}"</strong>.</p>`;
    const requesterInfo = `<p style="margin:0 0 16px 0; color:#1f2937;">Solicitante: <strong style="color:#496C61;">${requesterDisplay}</strong> - Teléfono: <strong style="color:#496C61;">${opts.requesterPhone}</strong></p>`;
    const messageBlock = opts.message
      ? `<div style="margin:16px 0; padding:14px 16px; background:#f0f4f3; border-left: 4px solid #496C61; border-radius:6px;"><div style="font-weight:600; color:#496C61; margin-bottom:8px; font-size:14px;">Mensaje enviado:</div><div style="white-space:pre-line; color:#1f2937; font-size:14px; line-height:1.6;">${opts.message}</div></div>`
      : '';
    const cta = `<div style="margin:24px 0; text-align:center;"><a href="https://modorural.com/mi-cuenta?tab=solicitudes" style="display:inline-block; padding:12px 32px; background:#496C61; color:#ffffff; text-decoration:none; border-radius:8px; font-weight:600; font-size:15px; transition:background 0.3s ease;">Ver solicitud</a></div>`;
    const footer = `<p style="margin:24px 0 0 0; color:#6b7280; font-size:14px; line-height:1.6;">Recibida el ${opts.createdAt.toLocaleString('es-UY')}. Aceptar o rechazar esta solicitud te ayudará a gestionar mejor tus contactos.</p>`;
    const body = `${intro}${requesterInfo}${messageBlock}${cta}${footer}`;
    return this.renderEmailLayout(
      'Recordatorio: solicitud de contacto pendiente',
      body,
    );
  }

  async ensureListingOwnership(listingId: string, userId: string) {
    const listing = await this.listings.findOne({ where: { id: listingId } });
    if (!listing) throw new NotFoundException('Listing no encontrado');
    if (listing.userId !== userId)
      throw new ForbiddenException('No eres propietario del listing');
  }

  async listForListing(
    listingId: string,
    ownerUserId: string,
    status?: string,
    page = 1,
    limit = 20,
  ) {
    await this.ensureListingOwnership(listingId, ownerUserId);
    const qb = this.repo
      .createQueryBuilder('cr')
      .where('cr.listingId = :listingId', { listingId })
      .orderBy('cr.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    if (status) qb.andWhere('cr.status = :status', { status });
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async listForUser(
    userId: string,
    direction: 'sent' | 'received',
    page = 1,
    limit = 20,
  ) {
    const qb = this.repo.createQueryBuilder('cr');
    if (direction === 'sent') {
      qb.where('cr.requesterUserId = :userId', { userId });
    } else {
      // received: owner of listing
      qb.innerJoin(Listing, 'l', 'l.id = cr.listingId').andWhere(
        'l.userId = :userId',
        { userId },
      );
    }
    const [items, total] = await qb
      .orderBy('cr.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit };
  }

  async updateStatus(
    id: string,
    status: 'accepted' | 'rejected',
    actorUserId: string,
  ) {
    throw new BadRequestException(
      'La aprobación manual fue deshabilitada. La conexión se crea automáticamente.',
    );
  }

  async remove(id: string, requesterId: string) {
    const cr = await this.repo.findOne({ where: { id } });
    if (!cr) return { affected: 0 };
    // allow requester to delete own request, or listing owner
    const listing = await this.listings.findOne({
      where: { id: cr.listingId },
    });
    if (cr.requesterUserId !== requesterId && listing?.userId !== requesterId) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta solicitud',
      );
    }
    await this.repo.delete({ id });
    return { affected: 1 };
  }
}
