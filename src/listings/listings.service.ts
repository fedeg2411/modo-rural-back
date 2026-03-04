import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing } from '../entities/listing.entity';
import { User } from '../entities/user.entity';
import { ListingView } from '../entities/listing-view.entity';
import { RoleLimit } from '../entities/role-limit.entity';
import { ListingMedia } from '../entities/listing-media.entity';
import { ListingPrice } from '../entities/listing-price.entity';
import { ListingFinancing } from '../entities/listing-financing.entity';
import { ListingCategory } from '../entities/listing-category.entity';
import { Conversation } from '../entities/conversation.entity';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';

@Injectable()
export class ListingsService {
  private readonly logger = new Logger(ListingsService.name);
  constructor(
    @InjectRepository(Listing)
    private readonly repo: Repository<Listing>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(ListingView)
    private readonly viewsRepo: Repository<ListingView>,
    @InjectRepository(RoleLimit)
    private readonly roleLimitRepo: Repository<RoleLimit>,
    @InjectRepository(ListingMedia)
    private readonly mediaRepo: Repository<ListingMedia>,
    @InjectRepository(ListingPrice)
    private readonly priceRepo: Repository<ListingPrice>,
    @InjectRepository(ListingFinancing)
    private readonly financingRepo: Repository<ListingFinancing>,
    @InjectRepository(ListingCategory)
    private readonly categoryRepo: Repository<ListingCategory>,
    @InjectRepository(Conversation)
    private readonly conversationsRepo: Repository<Conversation>,
    private readonly supabase: SupabaseService,
  ) {}

  private async isAdmin(authUserId?: string): Promise<boolean> {
    if (!authUserId) return false;
    const user = await this.usersRepo.findOne({ where: { authUserId } });
    return user?.role === 'administrador';
  }

  async paginate(params: {
    companyId?: string;
    categoryId?: string;
    condition?: string;
    isActive?: boolean;
    isApproved?: boolean;
    q?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }) {
    const {
      companyId,
      categoryId,
      condition,
      isActive,
      isApproved,
      q,
      minPrice,
      maxPrice,
      sortBy,
      order,
      page = 1,
      limit = 20,
    } = params;
    const qb = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.company', 'company')
      .leftJoinAndSelect('l.media', 'media')
      .leftJoinAndSelect('l.prices', 'price')
      .leftJoinAndSelect('l.financing', 'financing')
      .leftJoinAndSelect('l.listingCategories', 'lc')
      .leftJoinAndSelect('lc.category', 'cat');

    if (companyId) {
      qb.andWhere('l.companyId = :companyId', { companyId });
    }
    if (categoryId) {
      qb.andWhere('lc.categoryId = :categoryId', { categoryId });
    }
    if (condition) {
      qb.andWhere('l.condition = :condition', { condition });
    }
    if (isActive !== undefined) {
      qb.andWhere('l.isActive = :isActive', { isActive });
    }
    if (isApproved !== undefined) {
      qb.andWhere('l.isApproved = :isApproved', { isApproved });
    }
    if (q) {
      qb.andWhere('(l.title ILIKE :q OR l.description ILIKE :q)', {
        q: `%${q}%`,
      });
    }
    if (minPrice !== undefined) {
      qb.andWhere('price.amount >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      qb.andWhere('price.amount <= :maxPrice', { maxPrice });
    }

    if (sortBy) {
      const sortMap: Record<string, string> = {
        createdAt: 'l.createdAt',
        price: 'price.amount',
        year: 'l.year',
        title: 'l.title',
      };
      const sortCol = sortMap[sortBy] || 'l.createdAt';
      qb.orderBy(sortCol, order || 'DESC');
    } else {
      qb.orderBy('l.createdAt', 'DESC');
    }

    qb.take(Math.min(limit, 100)).skip((page - 1) * limit);

    const [items, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    };
  }

  async getMedia(listingId: string) {
    return this.mediaRepo.find({
      where: { listingId },
      order: { sortOrder: 'ASC' },
    });
  }

  async getPrice(listingId: string) {
    return this.priceRepo.findOne({
      where: { listingId },
      order: { createdAt: 'DESC' },
    });
  }

  async getFinancing(listingId: string) {
    return this.financingRepo.findOne({ where: { listingId } });
  }

  async getCategories(listingId: string) {
    const listingCategories = await this.categoryRepo.find({
      where: { listingId },
      relations: ['category'],
    });
    return listingCategories.map((lc) => lc.category);
  }

  async findOne(id: string) {
    const listing = await this.repo.findOne({
      where: { id },
      relations: [
        'company',
        'media',
        'prices',
        'financing',
        'listingCategories',
        'listingCategories.category',
      ],
    });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  /**
   * Obtener solo el número de WhatsApp de una publicación
   * Incluye si el usuario tiene whatsappListening activado en su plan
   */
  async getWhatsappNumber(id: string) {
    const listing = await this.repo.findOne({
      where: { id },
      select: ['id', 'userId', 'whatsappNumber'],
    });
    if (!listing) throw new NotFoundException('Listing not found');

    // Obtener información del usuario y su plan
    let whatsappListeningEnabled = false;
    if (listing.userId) {
      try {
        const user = await this.usersRepo.findOne({
          where: { authUserId: listing.userId },
        });
        if (user) {
          const roleLimit = await this.roleLimitRepo.findOne({
            where: { role: user.role },
          });
          whatsappListeningEnabled = roleLimit?.whatsappListening || false;
        }
      } catch (error) {
        this.logger.error(`Error fetching user role limit: ${error.message}`);
      }
    }

    return {
      listingId: listing.id,
      whatsappNumber: listing.whatsappNumber,
      whatsappListeningEnabled,
    };
  }

  async create(dto: CreateListingDto, authUserId?: string) {
    const entity = this.repo.create(dto);

    // Si el usuario tiene canVerifyListings habilitado, aprobar automáticamente
    if (authUserId) {
      try {
        const user = await this.usersRepo.findOne({ where: { authUserId } });
        if (user) {
          const roleLimit = await this.roleLimitRepo.findOne({
            where: { role: user.role },
          });
          if (roleLimit?.canVerifyListings) {
            entity.isApproved = true;
            this.logger.log(
              `Listing auto-approved for user ${authUserId} (role: ${user.role} with canVerifyListings)`,
            );
          }
        }
      } catch (error) {
        this.logger.error(
          `Error checking user verification status: ${error.message}`,
        );
        // Continuar sin aprobar si hay error
      }
    }

    return this.repo.save(entity);
  }

  async update(id: string, dto: UpdateListingDto, authUserId?: string) {
    const listing = await this.findOne(id);
    const isAdmin = await this.isAdmin(authUserId);
    if (authUserId && listing.userId !== authUserId && !isAdmin) {
      throw new NotFoundException('Listing not found or you are not the owner');
    }
    // Only admins can change approval and metrics
    if (!isAdmin) {
      const { isApproved, views, clicks, ...rest } = dto as any;
      Object.assign(listing, rest);
    } else {
      Object.assign(listing, dto);
    }
    return this.repo.save(listing);
  }

  async remove(id: string, authUserId?: string) {
    const listing = await this.findOne(id);
    const isAdmin = await this.isAdmin(authUserId);
    if (authUserId && listing.userId !== authUserId && !isAdmin) {
      throw new NotFoundException('Listing not found or you are not the owner');
    }
    await this.conversationsRepo
      .createQueryBuilder()
      .update()
      .set({ listingId: null })
      .where('listing_id = :id', { id })
      .execute();
    // remove files from storage for this listing
    try {
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'listings-media';
      const sb = this.supabase.from(bucket);
      // list objects under prefix
      const { data: listData, error: listError } = await sb.list(
        `listings/${id}`,
      );
      if (!listError && Array.isArray(listData) && listData.length > 0) {
        const paths = listData.map((f: any) => `listings/${id}/${f.name}`);
        await sb.remove(paths);
      }
    } catch (err) {
      // log but continue with DB delete
      console.warn('Failed to cleanup storage for listing', id, err);
    }

    await this.repo.remove(listing);
    return { id };
  }

  async setActive(id: string, authUserId: string, isActive: boolean) {
    const listing = await this.findOne(id);
    const isAdmin = await this.isAdmin(authUserId);
    if (listing.userId !== authUserId && !isAdmin) {
      throw new NotFoundException('Listing not found or you are not the owner');
    }
    listing.isActive = isActive;
    return this.repo.save(listing);
  }

  // Admin: approve/unapprove a listing
  async setApproved(id: string, authUserId: string, approved: boolean) {
    const isAdmin = await this.isAdmin(authUserId);
    if (!isAdmin) {
      this.logger.warn(`setApproved denied: user ${authUserId} is not admin`);
      throw new ForbiddenException('You are not allowed to approve listings');
    }
    const listing = await this.findOne(id);
    listing.isApproved = approved;
    return this.repo.save(listing);
  }

  // Public: increment view counter
  async addView(id: string) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');

    await this.repo
      .createQueryBuilder()
      .update(Listing)
      .set({ views: () => 'views + 1' })
      .where('id = :id', { id })
      .execute();

    // Get updated value
    const updated = await this.repo.findOne({
      where: { id },
      select: ['id', 'views'],
    });
    return {
      id,
      viewCount: updated?.views || 0,
      message: 'View recorded',
    };
  }

  // Public: increment click counter
  async addClick(id: string) {
    const listing = await this.repo.findOne({ where: { id } });
    if (!listing) throw new NotFoundException('Listing not found');

    await this.repo
      .createQueryBuilder()
      .update(Listing)
      .set({ clicks: () => 'clicks + 1' })
      .where('id = :id', { id })
      .execute();

    // Get updated value
    const updated = await this.repo.findOne({
      where: { id },
      select: ['id', 'clicks'],
    });
    return {
      id,
      clickCount: updated?.clicks || 0,
      message: 'Click recorded',
    };
  }

  /**
   * Obtener las últimas 8 publicaciones más vistas en las últimas 48 horas.
   * Si no hay suficientes con vistas recientes, complementa con las de más vistas totales.
   */
  async findTopViewedLast48Hours(limit = 8) {
    const threshold = new Date();
    threshold.setHours(threshold.getHours() - 48);

    // Primero intentamos obtener las más vistas en las últimas 48 horas desde listing_views
    const recentQuery = this.repo
      .createQueryBuilder('l')
      .leftJoin(
        'listing_views',
        'lv',
        'lv.listing_id = l.id AND lv.viewed_at >= :threshold',
        { threshold },
      )
      .leftJoinAndSelect('l.media', 'media')
      .leftJoinAndSelect('l.prices', 'price')
      .leftJoinAndSelect('l.company', 'company')
      .where('l.isActive = true')
      .andWhere('l.isApproved = true')
      .groupBy('l.id, media.id, price.id, company.id')
      .select('l.id')
      .addSelect('COUNT(lv.id)', 'recent_views')
      .orderBy('recent_views', 'DESC')
      .addOrderBy('l.createdAt', 'DESC')
      .limit(limit);

    const recentResults = await recentQuery.getRawMany();
    const recentIds = recentResults.map((r) => r.l_id);

    // Si no tenemos suficientes con vistas recientes, traer por vistas totales
    if (recentIds.length < limit) {
      const remaining = limit - recentIds.length;
      const fallbackQuery = this.repo
        .createQueryBuilder('l')
        .leftJoinAndSelect('l.media', 'media')
        .leftJoinAndSelect('l.prices', 'price')
        .leftJoinAndSelect('l.company', 'company')
        .where('l.isActive = true')
        .andWhere('l.isApproved = true');

      if (recentIds.length > 0) {
        fallbackQuery.andWhere('l.id NOT IN (:...recentIds)', { recentIds });
      }

      fallbackQuery
        .orderBy('l.views', 'DESC')
        .addOrderBy('l.createdAt', 'DESC')
        .limit(remaining);

      const fallbackResults = await fallbackQuery.getMany();
      const recentListings = await this.repo.find({
        where: recentIds.map((id) => ({ id })),
        relations: ['media', 'prices', 'company'],
      });
      return [...recentListings, ...fallbackResults];
    }

    // Obtener entidades completas con relaciones
    return this.repo.find({
      where: recentIds.map((id) => ({ id })),
      relations: ['media', 'prices', 'company'],
    });
  }

  /**
   * Obtener las últimas 8 publicaciones más nuevas
   */
  async findLatest(limit = 8) {
    return this.repo.find({
      where: { isActive: true, isApproved: true },
      relations: ['media', 'prices', 'company'],
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }

  /**
   * Obtener las últimas 8 publicaciones de una categoría
   */
  async findLatestByCategory(categoryId: string, limit = 8) {
    const qb = this.repo
      .createQueryBuilder('l')
      .leftJoinAndSelect('l.media', 'media')
      .leftJoinAndSelect('l.prices', 'price')
      .leftJoinAndSelect('l.company', 'company')
      .leftJoin('l.listingCategories', 'lc')
      .where('lc.categoryId = :categoryId', { categoryId })
      .andWhere('l.isActive = true')
      .andWhere('l.isApproved = true')
      .orderBy('l.createdAt', 'DESC')
      .take(Math.min(limit, 100));

    return qb.getMany();
  }
}
