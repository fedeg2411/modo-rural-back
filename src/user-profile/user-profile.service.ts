import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { RoleLimit } from '../entities/role-limit.entity';

@Injectable()
export class UserProfileService {
  private readonly logger = new Logger(UserProfileService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(RoleLimit)
    private readonly roleLimitRepo: Repository<RoleLimit>,
  ) {}

  /**
   * Obtiene el perfil completo del usuario
   */
  async getUserProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    return {
      id: user.id,
      authUserId: user.authUserId,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      location: user.location,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  /**
   * Obtiene TODAS las publicaciones de un usuario enriquecidas
   * Incluye: imagen, precio, categorías, stats
   */
  async getListingsForUser(userId: string) {
    // Primero verificar que el usuario existe
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    const sql = `
      SELECT 
        l.id,
        l.title,
        l.description,
        l.year,
        l.hours,
        l.condition,
        l.location_city AS "locationCity",
        l.location_province AS "locationProvince",
        l.location_country_code AS "locationCountryCode",
        l.is_verified AS "isVerified",
        l.is_active AS "isActive",
        l.views,
        l.clicks,
        lp.amount AS "price",
        lp.currency AS "currency",
        lp.discount_percent AS "discountPercent",
        c.id AS "categoryId",
        c.name AS "category",
        lm.url AS "imageUrl",
        l.created_at AS "createdAt",
        l.updated_at AS "updatedAt"
      FROM public.listings l
      LEFT JOIN public.listing_price lp ON lp.listing_id = l.id
      LEFT JOIN public.listing_categories lc ON lc.listing_id = l.id
      LEFT JOIN public.categories c ON c.id = lc.category_id
        LEFT JOIN LATERAL (
            SELECT url
            FROM public.listing_media
            WHERE listing_id = l.id
            ORDER BY 
              CASE WHEN LOWER(kind) = 'image' THEN 0 ELSE 1 END,
              sort_order NULLS LAST
            LIMIT 1
        ) lm ON TRUE
      WHERE l.user_id = $1
      ORDER BY l.created_at DESC;
    `;

    const rows = await this.userRepo.manager.query(sql, [user.id]);

    // Agrupar por listing y consolidar categorías
    const map: Record<string, any> = {};
    for (const row of rows) {
      if (!map[row.id]) {
        map[row.id] = {
          id: row.id,
          title: row.title,
          description: row.description,
          year: row.year,
          hours: row.hours,
          condition: row.condition,
          locationCity: row.locationCity,
          locationProvince: row.locationProvince,
          locationCountryCode: row.locationCountryCode,
          isVerified: row.isVerified,
          isActive: row.isActive,
          views: row.views,
          clicks: row.clicks,
          price: row.price,
          currency: row.currency,
          discountPercent: row.discountPercent,
          imageUrl: row.imageUrl,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
          categories: [],
        };
      }
      if (
        row.category &&
        !map[row.id].categories.some((c) => c.id === row.categoryId)
      ) {
        map[row.id].categories.push({
          id: row.categoryId,
          name: row.category,
        });
      }
    }

    return Object.values(map);
  }

  /**
   * Obtiene publicaciones filtradas por categoría específica
   * Mantiene todas las categorías del listing (no solo la filtrada)
   */
  async getListingsForUserByCategory(userId: string, categoryId: string) {
    // Verificar que el usuario existe
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    const sql = `
      SELECT 
        l.id,
        l.title,
        l.description,
        l.year,
        l.hours,
        l.condition,
        l.location_city AS "locationCity",
        l.location_province AS "locationProvince",
        l.location_country_code AS "locationCountryCode",
        l.is_verified AS "isVerified",
        l.is_active AS "isActive",
        l.views,
        l.clicks,
        lp.amount AS "price",
        lp.currency AS "currency",
        lp.discount_percent AS "discountPercent",
        c.id AS "categoryId",
        c.name AS "category",
        lm.url AS "imageUrl",
        l.created_at AS "createdAt",
        l.updated_at AS "updatedAt"
      FROM public.listings l
      LEFT JOIN public.listing_price lp ON lp.listing_id = l.id
      LEFT JOIN public.listing_categories lc ON lc.listing_id = l.id
      LEFT JOIN public.categories c ON c.id = lc.category_id
        LEFT JOIN LATERAL (
            SELECT url
            FROM public.listing_media
            WHERE listing_id = l.id
            ORDER BY 
              CASE WHEN LOWER(kind) = 'image' THEN 0 ELSE 1 END,
              sort_order NULLS LAST
            LIMIT 1
        ) lm ON TRUE
      WHERE l.user_id = $1
        AND EXISTS (
          SELECT 1 FROM public.listing_categories lc2
          WHERE lc2.listing_id = l.id AND lc2.category_id = $2
        )
      ORDER BY l.created_at DESC;
    `;

    const rows = await this.userRepo.manager.query(sql, [user.id, categoryId]);

    // Agrupar por listing
    const map: Record<string, any> = {};
    for (const row of rows) {
      if (!map[row.id]) {
        map[row.id] = {
          id: row.id,
          title: row.title,
          description: row.description,
          year: row.year,
          hours: row.hours,
          condition: row.condition,
          locationCity: row.locationCity,
          locationProvince: row.locationProvince,
          locationCountryCode: row.locationCountryCode,
          isVerified: row.isVerified,
          isActive: row.isActive,
          views: row.views,
          clicks: row.clicks,
          price: row.price,
          currency: row.currency,
          discountPercent: row.discountPercent,
          imageUrl: row.imageUrl,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
          categories: [],
        };
      }
      if (
        row.category &&
        !map[row.id].categories.some((c) => c.id === row.categoryId)
      ) {
        map[row.id].categories.push({
          id: row.categoryId,
          name: row.category,
        });
      }
    }

    return Object.values(map);
  }

  /**
   * Obtiene SOLO las categorías que tienen al menos UNA publicación
   * Retorna: [{ id, name, count }]
   * Útil para sidebar/menu de filtros
   */
  async getListingCategoryCounts(userId: string) {
    // Verificar que el usuario existe
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    const sql = `
      SELECT 
        c.id,
        c.name,
        COUNT(DISTINCT l.id) AS "count"
      FROM public.listing_categories lc
      INNER JOIN public.listings l ON l.id = lc.listing_id
      INNER JOIN public.categories c ON c.id = lc.category_id
      WHERE l.user_id = $1
      GROUP BY c.id, c.name
      ORDER BY c.name ASC;
    `;

    const result = await this.userRepo.manager.query(sql, [user.id]);

    return result.map((row: any) => ({
      id: row.id,
      name: row.name,
      count: parseInt(row.count, 10),
    }));
  }

  /**
   * Obtiene estadísticas de publicaciones del usuario
   */
  async getListingsStats(userId: string) {
    // Verificar que el usuario existe
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    const sql = `
      SELECT 
        COUNT(DISTINCT l.id) AS "totalListings",
        COALESCE(SUM(l.views), 0) AS "totalViews",
        COALESCE(SUM(l.clicks), 0) AS "totalClicks",
        COUNT(CASE WHEN l.is_active = true THEN 1 END) AS "activeListings",
        COUNT(CASE WHEN l.is_verified = true THEN 1 END) AS "verifiedListings",
        COUNT(DISTINCT lc.category_id) AS "totalCategories"
      FROM public.listings l
      LEFT JOIN public.listing_categories lc ON lc.listing_id = l.id
      WHERE l.user_id = $1;
    `;

    const result = await this.userRepo.manager.query(sql, [user.id]);

    return {
      totalListings: parseInt(result[0].totalListings, 10),
      totalViews: parseInt(result[0].totalViews, 10),
      totalClicks: parseInt(result[0].totalClicks, 10),
      activeListings: parseInt(result[0].activeListings, 10),
      verifiedListings: parseInt(result[0].verifiedListings, 10),
      totalCategories: parseInt(result[0].totalCategories, 10),
    };
  }

  /**
   * Dashboard del usuario: categorías, publicaciones y estadísticas
   */
  async getUserDashboard(userId: string) {
    // Obtener perfil
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    // Obtener categorías con publicaciones
    const categories = await this.getListingCategoryCounts(userId);

    // Obtener publicaciones
    const listings = await this.getListingsForUser(userId);

    // Obtener estadísticas
    const stats = await this.getListingsStats(userId);

    return {
      user: {
        id: user.id,
        authUserId: user.authUserId,
        email: user.email,
        name: user.name,
        lastName: user.lastName,
        location: user.location,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
      categories,
      listings,
      stats,
    };
  }

  /**
   * Información del rol del usuario: límites, colores, permisos
   */
  async getUserRoleInfo(userId: string) {
    // Obtener usuario
    const user = await this.userRepo.findOne({
      where: { authUserId: userId },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${userId} no encontrado`);
    }

    // Obtener información del rol
    const roleLimit = await this.roleLimitRepo.findOne({
      where: { role: user.role },
    });

    if (!roleLimit) {
      throw new NotFoundException(`Rol ${user.role} no encontrado`);
    }

    return {
      role: user.role,
      limits: {
        maxListings: roleLimit.maxListings,
        maxContactRequests: roleLimit.maxContactRequests,
        maxMediaPerListing: roleLimit.maxMediaPerListing,
        maxAdsRequests: roleLimit.maxAdsRequests,
        maxAdsActive: roleLimit.maxAdsActive,
      },
      permissions: {
        canVerifyListings: roleLimit.canVerifyListings,
        whatsappListening: roleLimit.whatsappListening,
        canAccessAdmin: roleLimit.canAccessAdmin,
      },
      display: {
        iconName: roleLimit.iconName,
        primaryColor: roleLimit.primaryColor,
        bgGradient: roleLimit.bgGradient,
        borderColor: roleLimit.borderColor,
        depth: roleLimit.depth,
      },
      price: roleLimit.price,
    };
  }
}
