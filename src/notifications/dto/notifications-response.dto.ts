export class NotificationCountsDto {
  /**
   * Cantidad de solicitudes de contacto pendientes
   * (para propietarios de listings)
   */
  pendingContactRequests: number;

  /**
   * Cantidad de solicitudes de contacto aceptadas
   * (para propietarios de listings)
   */
  acceptedContactRequests: number;

  /**
   * Cantidad de nuevos contactos añadidos a la libreta
   * (usuarios que no tenían antes)
   */
  newContacts: number;

  /**
   * Cantidad de mensajes sin leer
   */
  unreadMessages: number;

  /**
   * Cantidad total de conversaciones activas
   * (con al menos un mensaje)
   */
  activeConversations: number;

  /**
   * Cantidad de publicaciones vistas por el usuario
   */
  recentViews: number;

  /**
   * Cantidad total de publicaciones propias (listings creados por el usuario)
   */
  totalListings: number;

  /**
   * Cantidad de empresas a las que está asociado el usuario
   */
  associatedCompanies: number;

  /**
   * Cantidad de contactos que tiene el usuario
   */
  totalContacts: number;

  /**
   * Cantidad total de favoritos del usuario
   */
  totalFavorites: number;

  /**
   * Timestamp de la última actualización
   */
  lastUpdated: Date;
}
