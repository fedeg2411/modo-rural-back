import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import { NotificationCountsDto } from './dto/notifications-response.dto';

@Controller('notifications')
@UseGuards(SupabaseAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * GET /notifications/counts
   * Obtiene todos los conteos de notificaciones para el usuario autenticado
   *
   * @returns {
   *   pendingContactRequests: number,      // Solicitudes pendientes en mis listings
   *   acceptedContactRequests: number,    // Solicitudes aceptadas en mis listings
   *   newContacts: number,                // Contactos añadidos últimos 7 días
   *   unreadMessages: number,             // Mensajes sin leer
   *   activeConversations: number,        // Conversaciones activas
   *   recentViews: number,                // Publicaciones vistas por el usuario
   *   totalListings: number,             // Publicaciones propias
   *   associatedCompanies: number,       // Empresas asociadas
   *   totalContacts: number,             // Contactos totales
   *   totalFavorites: number,            // Favoritos totales
   *   lastUpdated: Date                   // Timestamp de actualización
   * }
   */
  @Get('counts')
  async getNotificationCounts(
    @Request() req: any,
  ): Promise<NotificationCountsDto> {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User not found in request');
    }
    return this.notificationsService.getNotificationCounts(userId);
  }

  /**
   * GET /notifications/pending-requests
   * Obtiene solo el conteo de solicitudes de contacto pendientes
   */
  @Get('pending-requests')
  async getPendingContactRequests(
    @Request() req: any,
  ): Promise<{ count: number }> {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User not found in request');
    }
    const count =
      await this.notificationsService.getPendingContactRequestsCount(userId);
    return { count };
  }

  /**
   * GET /notifications/unread-messages
   * Obtiene solo el conteo de mensajes sin leer
   */
  @Get('unread-messages')
  async getUnreadMessages(@Request() req: any): Promise<{ count: number }> {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User not found in request');
    }
    const count =
      await this.notificationsService.getUnreadMessagesCount(userId);
    return { count };
  }

  /**
   * GET /notifications/new-contacts
   * Obtiene solo el conteo de nuevos contactos
   */
  @Get('new-contacts')
  async getNewContacts(@Request() req: any): Promise<{ count: number }> {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User not found in request');
    }
    const count = await this.notificationsService.getNewContactsCount(userId);
    return { count };
  }
}
