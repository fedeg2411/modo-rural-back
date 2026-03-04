import { Controller, Get, Param, UseGuards, Req } from '@nestjs/common';
import { UserProfileService } from './user-profile.service';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('users')
export class UserProfileController {
  constructor(private readonly service: UserProfileService) {}

  /**
   * GET /users/:userId
   * Obtiene información completa del perfil de usuario
   */
  @Get(':userId')
  getUserProfile(@Param('userId') userId: string) {
    return this.service.getUserProfile(userId);
  }

  /**
   * GET /users/:userId/me
   * Obtiene el perfil del usuario autenticado
   */
  @Get('me/profile')
  @UseGuards(SupabaseAuthGuard)
  getMyProfile(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.getUserProfile(authUserId);
  }

  /**
   * GET /users/:userId/listings
   * Obtiene TODAS las publicaciones de un usuario enriquecidas
   * (imagen, precio, categorías)
   */
  @Get(':userId/listings')
  getUserListings(@Param('userId') userId: string) {
    return this.service.getListingsForUser(userId);
  }

  /**
   * GET /users/:userId/listings/category/:categoryId
   * Obtiene publicaciones de un usuario filtradas por categoría específica
   */
  @Get(':userId/listings/category/:categoryId')
  getUserListingsByCategory(
    @Param('userId') userId: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.service.getListingsForUserByCategory(userId, categoryId);
  }

  /**
   * GET /users/:userId/listings-by-category
   * Obtiene SOLO las categorías que tiene al menos UNA publicación
   * Útil para sidebar/menu de filtros
   */
  @Get(':userId/listings-by-category')
  getUserListingsByCategories(@Param('userId') userId: string) {
    return this.service.getListingCategoryCounts(userId);
  }

  /**
   * GET /users/:userId/listings/stats
   * Obtiene estadísticas de publicaciones del usuario
   */
  @Get(':userId/listings/stats')
  getUserListingsStats(@Param('userId') userId: string) {
    return this.service.getListingsStats(userId);
  }

  /**
   * GET /users/me/dashboard
   * Dashboard del usuario autenticado con categorías, publicaciones y estadísticas
   */
  @Get('me/dashboard')
  @UseGuards(SupabaseAuthGuard)
  getMyDashboard(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.getUserDashboard(authUserId);
  }

  /**
   * GET /users/me/role-info
   * Información del rol del usuario autenticado: límites, colores, permisos
   */
  @Get('me/role-info')
  @UseGuards(SupabaseAuthGuard)
  getMyRoleInfo(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.getUserRoleInfo(authUserId);
  }
}
