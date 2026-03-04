import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactRequest } from '../entities/contact-request.entity';
import { Message } from '../entities/message.entity';
import { Conversation } from '../entities/conversation.entity';
import { ConversationParticipant } from '../entities/conversation-participant.entity';
import { UserContact } from '../entities/user-contact.entity';
import { Listing } from '../entities/listing.entity';
import { Company } from '../entities/company.entity';
import { ListingFavorite } from '../entities/listing-favorite.entity';
import { ListingView } from '../entities/listing-view.entity';
import { NotificationCountsDto } from './dto/notifications-response.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(ContactRequest)
    private readonly contactRequests: Repository<ContactRequest>,
    @InjectRepository(Message) private readonly messages: Repository<Message>,
    @InjectRepository(Conversation)
    private readonly conversations: Repository<Conversation>,
    @InjectRepository(ConversationParticipant)
    private readonly conversationParticipants: Repository<ConversationParticipant>,
    @InjectRepository(UserContact)
    private readonly userContacts: Repository<UserContact>,
    @InjectRepository(Listing) private readonly listings: Repository<Listing>,
    @InjectRepository(Company) private readonly companies: Repository<Company>,
    @InjectRepository(ListingFavorite)
    private readonly favorites: Repository<ListingFavorite>,
    @InjectRepository(ListingView)
    private readonly listingViews: Repository<ListingView>,
  ) {}

  /**
   * Obtiene todos los conteos de notificaciones para un usuario
   * @param userId - UUID del usuario autenticado
   * @returns NotificationCountsDto con todos los conteos
   */
  async getNotificationCounts(userId: string): Promise<NotificationCountsDto> {
    const [
      pendingContactRequests,
      acceptedContactRequests,
      newContacts,
      unreadMessages,
      activeConversations,
      recentViews,
      totalListings,
      associatedCompanies,
      totalContacts,
      totalFavorites,
    ] = await Promise.all([
      this.countPendingContactRequests(userId),
      this.countAcceptedContactRequests(userId),
      this.countNewContacts(userId),
      this.countUnreadMessages(userId),
      this.countActiveConversations(userId),
      this.countRecentViews(userId),
      this.countUserListings(userId),
      this.countAssociatedCompanies(userId),
      this.countTotalContacts(userId),
      this.countFavorites(userId),
    ]);

    return {
      pendingContactRequests,
      acceptedContactRequests,
      newContacts,
      unreadMessages,
      activeConversations,
      recentViews,
      totalListings,
      associatedCompanies,
      totalContacts,
      totalFavorites,
      lastUpdated: new Date(),
    };
  }

  /**
   * Cuenta solicitudes de contacto pendientes para listings del usuario
   */
  private async countPendingContactRequests(userId: string): Promise<number> {
    return 0;
  }

  /**
   * Cuenta solicitudes de contacto aceptadas para listings del usuario
   */
  private async countAcceptedContactRequests(userId: string): Promise<number> {
    return this.contactRequests
      .createQueryBuilder('cr')
      .innerJoin('cr.listing', 'l')
      .where('l.userId = :userId', { userId })
      .andWhere('cr.status = :status', { status: 'accepted' })
      .getCount();
  }

  /**
   * Cuenta nuevos contactos (creados en últimos 7 días)
   * Opcionalmente puedes cambiar la lógica a "contactos que nunca antes tuvo"
   */
  private async countNewContacts(userId: string): Promise<number> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return this.userContacts
      .createQueryBuilder('uc')
      .where('uc.ownerUserId = :userId', { userId })
      .andWhere('uc.createdAt >= :sevenDaysAgo', { sevenDaysAgo })
      .andWhere('uc.isBlocked = :isBlocked', { isBlocked: false })
      .getCount();
  }

  /**
   * Cuenta mensajes sin leer para el usuario
   * Un mensaje es "sin leer" si:
   * - El usuario es participante en la conversación
   * - El mensaje fue creado después del campo read_until del participante
   *
   * Nota: Requiere que message.entity tenga read_until o similar
   * Por ahora usamos una aproximación: mensajes donde senderUserId != userId
   * y la conversación es activa
   */
  private async countUnreadMessages(userId: string): Promise<number> {
    // Sin campo read_until, aproximamos "no leídos" como conversaciones donde hay mensajes de otros.
    // Contamos conversaciones distintas con al menos un mensaje enviado por otro usuario.
    const result = await this.messages
      .createQueryBuilder('m')
      .select('COUNT(DISTINCT m.conversationId)', 'cnt')
      .innerJoin(
        ConversationParticipant,
        'cp',
        'cp.conversationId = m.conversationId',
      )
      .where('cp.userId = :userId', { userId })
      .andWhere('m.senderUserId != :userId', { userId })
      .getRawOne<{ cnt: string }>();

    return Number(result?.cnt ?? 0);
  }

  /**
   * Cuenta conversaciones activas (que tienen al menos 1 mensaje y el usuario es participante)
   */
  private async countActiveConversations(userId: string): Promise<number> {
    return this.conversationParticipants
      .createQueryBuilder('cp')
      .innerJoin('cp.conversation', 'c')
      .innerJoin(
        (qb) => {
          return (
            qb
              // Seleccionar la columna con su nombre real en DB (conversation_id)
              .select('DISTINCT m.conversation_id')
              .from(Message, 'm')
          );
        },
        'm',
        'm.conversation_id = cp.conversation_id',
      )
      .where('cp.userId = :userId', { userId })
      .getCount();
  }

  /**
   * Cantidad de publicaciones vistas por el usuario (últimos vistos)
   */
  private async countRecentViews(userId: string): Promise<number> {
    return this.listingViews.count({ where: { userId } });
  }

  /**
   * Cantidad total de publicaciones propias (listings del usuario)
   */
  private async countUserListings(userId: string): Promise<number> {
    return this.listings.count({ where: { userId } });
  }

  /**
   * Cantidad de empresas asociadas al usuario (tabla users_companies)
   */
  private async countAssociatedCompanies(userId: string): Promise<number> {
    return this.companies
      .createQueryBuilder('c')
      .innerJoin('c.users', 'u', 'u.authUserId = :userId', { userId })
      .getCount();
  }

  /**
   * Cantidad total de contactos que tiene el usuario
   */
  private async countTotalContacts(userId: string): Promise<number> {
    return this.userContacts.count({
      where: { ownerUserId: userId, isBlocked: false },
    });
  }

  /**
   * Cantidad total de favoritos del usuario
   */
  private async countFavorites(userId: string): Promise<number> {
    return this.favorites.count({ where: { userId } });
  }

  /**
   * Obtiene solo el conteo de solicitudes pendientes
   */
  async getPendingContactRequestsCount(userId: string): Promise<number> {
    return this.countPendingContactRequests(userId);
  }

  /**
   * Obtiene solo el conteo de mensajes sin leer
   */
  async getUnreadMessagesCount(userId: string): Promise<number> {
    return this.countUnreadMessages(userId);
  }

  /**
   * Obtiene solo el conteo de nuevos contactos
   */
  async getNewContactsCount(userId: string): Promise<number> {
    return this.countNewContacts(userId);
  }
}
