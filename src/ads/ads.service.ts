import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { AdSlotAd } from '../entities/ad-slot-ad.entity';
import { User } from '../entities/user.entity';
import { Company } from '../entities/company.entity';
import { Listing } from '../entities/listing.entity';
import { CreateAdRequestDto } from './dto/create-ad-request.dto';
import { UpdateAdRequestDto } from './dto/update-ad-request.dto';
import { ReviewAdDto } from './dto/review-ad.dto';
import { CancelAdDto } from './dto/cancel-ad.dto';
import { StorageService } from './storage.service';

@Injectable()
export class AdsService {
  constructor(
    @InjectRepository(AdSlotAd)
    private readonly repo: Repository<AdSlotAd>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(Listing)
    private readonly listingRepo: Repository<Listing>,
    private readonly storage: StorageService,
  ) {}

  // Render endpoint - public, get active ads for a slot/tab/type
  async render(slotKey: string, tabKey: string, type: string) {
    // For the new ad_slot_ads model, we ignore "type" (only image tabs)
    // and filter by slotKey + optional tabKey within the tabs array.
    const slotAds = await this.repo.find({
      where: {
        slotKey,
        status: 'accepted',
        isActive: true,
      },
      order: { createdAt: 'DESC' },
    });

    const filtered = slotAds
      .map((ad) => {
        const tabs = (ad.tabs || []).filter(
          (t) => !tabKey || t.tab_key === tabKey,
        );
        return {
          ...ad,
          tabs,
        };
      })
      .filter((ad) => ad.tabs.length > 0);

    // Increment impressions for all returned ads (best-effort)
    if (filtered.length > 0) {
      const ids = filtered.map((a) => a.id);
      await this.repo
        .createQueryBuilder()
        .update(AdSlotAd)
        .set({ impressionsCount: () => 'impressions_count + 1' })
        .where('id IN (:...ids)', { ids })
        .execute();
    }

    return filtered;
  }

  // Create ad request - user submits a new ad
  async createRequest(dto: CreateAdRequestDto, ownerUserId: string) {
    // Enforce per-role limits for pending ad requests
    await this.ensureCanCreateAdRequest(ownerUserId);
    // Validate optional associations
    let companyId = dto.companyId ?? null;
    if (companyId) {
      const company = await this.companyRepo.findOne({
        where: { id: companyId },
      });
      if (!company) {
        throw new NotFoundException(`Company ${companyId} not found`);
      }
    }

    const listingId = dto.listingId ?? null;
    if (listingId) {
      const listing = await this.listingRepo.findOne({
        where: { id: listingId },
      });
      if (!listing) {
        throw new NotFoundException(`Listing ${listingId} not found`);
      }
      // If no companyId was provided, inherit from listing if available
      if (!companyId && listing.companyId) {
        companyId = listing.companyId;
      }
    }

    // Map legacy DTO into new ad_slot_ads structure (image tabs only)
    const tabs = [
      {
        tab_key: dto.tabKey,
        image_url: dto.imageUrl,
        click_url: dto.clickUrl,
      },
    ];

    const viewProbability =
      dto.viewProbability !== undefined
        ? Math.max(0, Math.min(100, Math.round(dto.viewProbability * 100)))
        : 100;

    const ad = this.repo.create({
      slotKey: dto.slotKey,
      requesterUserId: ownerUserId,
      companyId,
      listingId,
      tabs,
      durationMs: dto.durationMs ?? 5000,
      viewProbability,
      status: 'pending',
      isActive: true,
    });
    return this.repo.save(ad);
  }

  // Update own request - user updates pending request
  async updateRequest(id: string, dto: UpdateAdRequestDto, userId: string) {
    const ad = await this.findOne(id);

    // Only allow updating own pending ads
    if (ad.requesterUserId !== userId) {
      throw new ForbiddenException('Can only update your own ads');
    }
    if (ad.status !== 'pending') {
      throw new BadRequestException('Can only update pending ads');
    }

    // Update first tab only (simple model)
    const currentTabs = ad.tabs || [];
    const first = (currentTabs[0] as any) || {
      tab_key: dto.tabKey ?? 'default',
      image_url: dto.imageUrl ?? null,
      click_url: dto.clickUrl ?? null,
    };
    const updatedFirst = {
      ...first,
      image_url: dto.imageUrl ?? first.image_url,
      click_url: dto.clickUrl ?? first.click_url,
    };
    ad.tabs = [updatedFirst, ...currentTabs.slice(1)];

    // Update associations if provided
    if (dto.companyId !== undefined) {
      if (dto.companyId === null) {
        ad.companyId = null;
      } else {
        const company = await this.companyRepo.findOne({
          where: { id: dto.companyId },
        });
        if (!company) {
          throw new NotFoundException(`Company ${dto.companyId} not found`);
        }
        ad.companyId = dto.companyId;
      }
    }

    if (dto.listingId !== undefined) {
      if (dto.listingId === null) {
        ad.listingId = null;
      } else {
        const listing = await this.listingRepo.findOne({
          where: { id: dto.listingId },
        });
        if (!listing) {
          throw new NotFoundException(`Listing ${dto.listingId} not found`);
        }
        ad.listingId = dto.listingId;
        if (!ad.companyId && listing.companyId) {
          ad.companyId = listing.companyId;
        }
      }
    }

    if (dto.durationMs !== undefined) {
      ad.durationMs = dto.durationMs;
    }
    if (dto.viewProbability !== undefined) {
      // Convert from 0-1 range to 0-100 range if needed
      const probability =
        typeof dto.viewProbability === 'number'
          ? Math.round(dto.viewProbability * 100)
          : dto.viewProbability;
      ad.viewProbability = Math.max(0, Math.min(100, probability));
    }

    return this.repo.save(ad);
  }

  // Cancel own request
  async cancelRequest(id: string, dto: CancelAdDto, userId: string) {
    const ad = await this.findOne(id);

    if (ad.requesterUserId !== userId) {
      throw new ForbiddenException('Can only cancel your own ads');
    }
    if (!['pending', 'accepted'].includes(ad.status)) {
      throw new BadRequestException('Can only cancel pending or accepted ads');
    }

    ad.status = 'rejected';
    if (dto.reason) {
      // Store cancel reason in clicksCount/impressionsCount is not appropriate; keep as comment in future if needed
    }
    ad.isActive = false;

    return this.repo.save(ad);
  }

  // List own requests
  async listOwnRequests(userId: string) {
    return this.repo.find({
      where: { requesterUserId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  // Admin: list all requests with filters
  async listAdminRequests(filters?: { status?: string; slotKey?: string }) {
    const where: FindOptionsWhere<AdSlotAd> = {};
    if (filters?.status) (where as any).status = filters.status;
    if (filters?.slotKey) (where as any).slotKey = filters.slotKey;

    return this.repo.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  // Admin: review (approve/reject) request
  async reviewRequest(id: string, dto: ReviewAdDto, reviewerUserId: string) {
    const ad = await this.findOne(id);

    if (ad.status !== 'pending') {
      throw new BadRequestException('Can only review pending ads');
    }

    ad.status = dto.status; // 'accepted' or 'rejected'
    if (dto.status === 'accepted') {
      await this.ensureCanActivateAd(ad.requesterUserId ?? null);
      ad.isActive = true;
    } else {
      ad.isActive = false;
    }

    return this.repo.save(ad);
  }

  // Admin: pause active ad
  async pauseAd(id: string) {
    const ad = await this.findOne(id);

    if (ad.status !== 'accepted' || !ad.isActive) {
      throw new BadRequestException('Can only pause accepted and active ads');
    }

    ad.isActive = false;

    return this.repo.save(ad);
  }

  // Admin: resume paused ad
  async resumeAd(id: string) {
    const ad = await this.findOne(id);

    if (ad.status !== 'accepted' || ad.isActive) {
      throw new BadRequestException(
        'Can only resume accepted but inactive ads',
      );
    }

    ad.isActive = true;

    return this.repo.save(ad);
  }

  // Helper: find one
  async findOne(id: string) {
    const ad = await this.repo.findOne({ where: { id } });
    if (!ad) throw new NotFoundException(`Ad with id ${id} not found`);
    return ad;
  }

  // Legacy: find all with pagination
  async findAll(params: {
    page?: number;
    limit?: number;
    slotKey?: string;
    isActive?: string | boolean;
    companyId?: string;
    activeWindow?: 'now' | 'any';
  }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const where: FindOptionsWhere<AdSlotAd> = {};
    if (params.slotKey) (where as any).slotKey = params.slotKey;
    if (params.companyId) (where as any).companyId = params.companyId;
    if (typeof params.isActive !== 'undefined') {
      const v =
        typeof params.isActive === 'string'
          ? params.isActive === 'true'
          : !!params.isActive;
      (where as any).isActive = v;
    }

    const qb = this.repo.createQueryBuilder('a').where(where);
    if (params.activeWindow === 'now') {
      qb.andWhere("a.status = 'accepted'").andWhere('a.is_active = true');
    }
    qb.orderBy('a.created_at', 'DESC');

    qb.skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  // Legacy: create
  async create(dto: CreateAdRequestDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  // Legacy: update
  async update(id: string, dto: UpdateAdRequestDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  // Legacy: remove
  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.repo.remove(entity);
    return { id };
  }

  private async ensureCanCreateAdRequest(authUserId: string) {
    // Resolve user role from public.users using auth_user_id
    const [user] = await this.repo.query(
      'SELECT role FROM public.users WHERE auth_user_id = $1',
      [authUserId],
    );
    if (!user?.role) {
      throw new BadRequestException('User role not found for ad request');
    }

    const [limits] = await this.repo.query(
      'SELECT max_ads_requests FROM public.role_limits WHERE role = $1',
      [user.role],
    );
    const max = Number(limits?.max_ads_requests ?? 0);
    if (!max) {
      return;
    }

    const [row] = await this.repo.query(
      "SELECT COUNT(*)::int AS count FROM public.ad_slot_ads WHERE requester_user_id = $1 AND status = 'pending'",
      [authUserId],
    );
    const current = Number(row?.count ?? 0);
    if (current >= max) {
      throw new BadRequestException(
        `Has alcanzado el máximo de solicitudes de anuncios pendientes permitidas (${max}).`,
      );
    }
  }

  // Admin: Create ad directly (without approval workflow)
  async createAdminAd(dto: any, adminUserId: string) {
    // Verify slot exists
    const slot = await this.repo.query(
      'SELECT key FROM public.ad_slots WHERE key = $1',
      [dto.slotKey],
    );
    if (!slot || slot.length === 0) {
      throw new NotFoundException('Slot not found');
    }

    // Validate optional associations
    let companyId = dto.companyId ?? null;
    if (companyId) {
      const company = await this.companyRepo.findOne({
        where: { id: companyId },
      });
      if (!company) {
        throw new NotFoundException(`Company ${companyId} not found`);
      }
    }

    const listingId = dto.listingId ?? null;
    if (listingId) {
      const listing = await this.listingRepo.findOne({
        where: { id: listingId },
      });
      if (!listing) {
        throw new NotFoundException(`Listing ${listingId} not found`);
      }
      if (!companyId && listing.companyId) {
        companyId = listing.companyId;
      }
    }

    // Create ad with admin settings
    const ad = new AdSlotAd();
    ad.slotKey = dto.slotKey;
    ad.requesterUserId = adminUserId;
    ad.companyId = companyId;
    ad.listingId = listingId;
    ad.tabs = (dto.tabs || []).map((tab: any) => ({
      tab_key: tab.tabKey,
      image_url: tab.imageUrl,
      click_url: tab.clickUrl,
    }));
    ad.durationMs = dto.durationMs || 5000;
    ad.viewProbability = Math.max(0, Math.min(100, dto.viewProbability || 100));
    ad.status = 'accepted'; // Direct creation = auto-approved
    ad.isActive = true; // Always active from the start

    return this.repo.save(ad);
  }

  // Admin: Update existing ad
  async updateAdminAd(id: string, dto: any) {
    // Verify ad exists
    const ad = await this.findOne(id);
    if (!ad) {
      throw new NotFoundException('Ad not found');
    }

    // Only allow updating non-rejected ads
    if (ad.status === 'rejected') {
      throw new BadRequestException('Cannot update rejected ads');
    }

    // Update slot if provided
    if (dto.slotKey !== undefined) {
      const slot = await this.repo.query(
        'SELECT key FROM public.ad_slots WHERE key = $1',
        [dto.slotKey],
      );
      if (!slot || slot.length === 0) {
        throw new NotFoundException('Slot not found');
      }
      ad.slotKey = dto.slotKey;
    }

    // Handle tabs update - delete old images and update tabs
    if (dto.tabs !== undefined && Array.isArray(dto.tabs)) {
      // Delete old images from storage if they exist
      if (ad.tabs && ad.tabs.length > 0) {
        const oldImagePaths = ad.tabs
          .map((tab: any) => tab.image_path)
          .filter((path) => path);
        if (oldImagePaths.length > 0) {
          await this.storage.deleteAdImages(oldImagePaths);
        }
      }

      // Update tabs with new ones
      ad.tabs = (dto.tabs || []).map((tab: any) => ({
        tab_key: tab.tabKey,
        image_url: tab.imageUrl,
        image_path: tab.imagePath || undefined,
        click_url: tab.clickUrl,
      }));
    }

    // Update associations if provided
    if (dto.companyId !== undefined) {
      if (dto.companyId === null) {
        ad.companyId = null;
      } else {
        const company = await this.companyRepo.findOne({
          where: { id: dto.companyId },
        });
        if (!company) {
          throw new NotFoundException(`Company ${dto.companyId} not found`);
        }
        ad.companyId = dto.companyId;
      }
    }

    if (dto.listingId !== undefined) {
      if (dto.listingId === null) {
        ad.listingId = null;
      } else {
        const listing = await this.listingRepo.findOne({
          where: { id: dto.listingId },
        });
        if (!listing) {
          throw new NotFoundException(`Listing ${dto.listingId} not found`);
        }
        ad.listingId = dto.listingId;
        if (!ad.companyId && listing.companyId) {
          ad.companyId = listing.companyId;
        }
      }
    }

    // Update duration if provided
    if (dto.durationMs !== undefined) {
      if (dto.durationMs < 100) {
        throw new BadRequestException('Duration must be at least 100ms');
      }
      ad.durationMs = dto.durationMs;
    }

    // Update view probability if provided
    if (dto.viewProbability !== undefined) {
      const probability =
        typeof dto.viewProbability === 'number'
          ? Math.round(dto.viewProbability * 100)
          : dto.viewProbability;
      ad.viewProbability = Math.max(0, Math.min(100, probability));
    }

    // Update active status if provided
    if (dto.isActive !== undefined) {
      ad.isActive = dto.isActive;
    }

    // Update timestamp
    ad.updatedAt = new Date();

    return this.repo.save(ad);
  }

  // Admin: Search dropdown options for users, companies, or listings
  async searchTargets(params: {
    type?: 'user' | 'company' | 'listing';
    search?: string;
    page?: number;
    limit?: number;
    companyId?: string;
    userId?: string;
  }) {
    const type = (params.type as any) || 'user';
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(50, Math.max(1, params.limit || 10));
    const skip = (page - 1) * limit;
    const search = (params.search || '').trim();

    if (type === 'company') {
      const qb = this.companyRepo
        .createQueryBuilder('c')
        .select(['c.id', 'c.name', 'c.taxId', 'c.phone', 'c.createdAt'])
        .orderBy('c.createdAt', 'DESC')
        .skip(skip)
        .take(limit);

      if (search) {
        qb.where('(c.name ILIKE :q OR c.taxId ILIKE :q)', { q: `%${search}%` });
      }

      const [companies, total] = await qb.getManyAndCount();

      return {
        type: 'company',
        items: companies.map((c) => ({
          id: c.id,
          label: c.name,
          subtitle: c.taxId || c.phone || '',
          type: 'company',
        })),
        total,
        page,
        limit,
        hasMore: skip + companies.length < total,
      };
    }

    if (type === 'listing') {
      const qb = this.listingRepo
        .createQueryBuilder('l')
        .leftJoinAndSelect('l.company', 'c')
        .leftJoinAndSelect('l.user', 'u')
        .select([
          'l.id',
          'l.title',
          'l.createdAt',
          'c.id',
          'c.name',
          'u.authUserId',
          'u.name',
          'u.email',
        ])
        .orderBy('l.createdAt', 'DESC')
        .skip(skip)
        .take(limit);

      if (params.companyId) {
        qb.andWhere('l.company_id = :companyId', {
          companyId: params.companyId,
        });
      }
      if (params.userId) {
        qb.andWhere('l.user_id = :userId', { userId: params.userId });
      }
      if (search) {
        qb.andWhere(
          '(l.title ILIKE :q OR c.name ILIKE :q OR u.email ILIKE :q OR u.name ILIKE :q)',
          { q: `%${search}%` },
        );
      }

      const [listings, total] = await qb.getManyAndCount();

      return {
        type: 'listing',
        items: listings.map((l) => ({
          id: l.id,
          label: l.title,
          subtitle: l.company?.name || l.user?.email || '',
          type: 'listing',
          companyId: l.company?.id || null,
          userId: l.user?.authUserId || null,
        })),
        total,
        page,
        limit,
        hasMore: skip + listings.length < total,
      };
    }

    // Default: users
    const qb = this.userRepo
      .createQueryBuilder('u')
      .select([
        'u.authUserId',
        'u.email',
        'u.name',
        'u.lastName',
        'u.createdAt',
        'u.role',
      ])
      .orderBy('u.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (search) {
      qb.where(
        '(u.name ILIKE :q OR u.lastName ILIKE :q OR u.email ILIKE :q OR u.phone ILIKE :q)',
        { q: `%${search}%` },
      );
    }

    const [users, total] = await qb.getManyAndCount();

    return {
      type: 'user',
      items: users.map((u) => ({
        id: u.authUserId,
        label: [u.name, u.lastName].filter(Boolean).join(' ').trim() || u.email,
        subtitle: u.email,
        type: 'user',
        role: u.role,
      })),
      total,
      page,
      limit,
      hasMore: skip + users.length < total,
    };
  }

  // Admin: List all ads (with optional filters)
  async listAdminAds(filters?: {
    status?: string;
    slotKey?: string;
    page?: number;
    limit?: number;
  }) {
    const where: FindOptionsWhere<AdSlotAd> = {};
    if (filters?.status) (where as any).status = filters.status;
    if (filters?.slotKey) (where as any).slotKey = filters.slotKey;

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const [items, total] = await this.repo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      items,
      total,
      page,
      limit,
    };
  }

  // Admin: Delete ad
  async deleteAdminAd(id: string) {
    const ad = await this.findOne(id);

    if (!ad) {
      throw new NotFoundException('Ad not found');
    }

    // Delete associated images from storage
    if (ad.tabs && ad.tabs.length > 0) {
      const imagePaths = ad.tabs
        .map((tab: any) => tab.image_path)
        .filter((path) => path);
      if (imagePaths.length > 0) {
        await this.storage.deleteAdImages(imagePaths);
      }
    }

    await this.repo.delete(id);

    return {
      message: 'Ad deleted successfully',
      id,
    };
  }

  // Upload ad image to Supabase Storage
  async uploadAdImage(
    file: any,
    adId: string,
  ): Promise<{ imageUrl: string; imagePath: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate file is image
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File must be an image');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    return this.storage.uploadAdImage(file, adId);
  }

  private async ensureCanActivateAd(authUserId: string | null) {
    if (!authUserId) {
      return;
    }

    const [user] = await this.repo.query(
      'SELECT role FROM public.users WHERE auth_user_id = $1',
      [authUserId],
    );
    if (!user?.role) {
      return;
    }

    const [limits] = await this.repo.query(
      'SELECT max_ads_active FROM public.role_limits WHERE role = $1',
      [user.role],
    );
    const max = Number(limits?.max_ads_active ?? 0);
    if (!max) {
      return;
    }

    const [row] = await this.repo.query(
      "SELECT COUNT(*)::int AS count FROM public.ad_slot_ads WHERE requester_user_id = $1 AND status = 'accepted' AND is_active = true",
      [authUserId],
    );
    const current = Number(row?.count ?? 0);
    if (current >= max) {
      throw new BadRequestException(
        `Has alcanzado el máximo de anuncios activos permitidos (${max}).`,
      );
    }
  }

  // Lookup: users for dropdown
  async searchUsersForDropdown(params: {
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page && params.page > 0 ? params.page : 1;
    const limit =
      params.limit && params.limit > 0 ? Math.min(params.limit, 100) : 20;
    const skip = (page - 1) * limit;

    const qb = this.userRepo
      .createQueryBuilder('u')
      .select([
        'u.authUserId AS id',
        'u.email AS email',
        'u.name AS name',
        'u.lastName AS lastName',
        'u.role AS role',
        'u.createdAt AS createdAt',
      ])
      .orderBy('u.created_at', 'DESC')
      .offset(skip)
      .limit(limit);

    if (params.search) {
      const term = `%${params.search.trim().toLowerCase()}%`;
      qb.where(
        '(LOWER(u.email) LIKE :term OR LOWER(u.name) LIKE :term OR LOWER(u.lastName) LIKE :term)',
        { term },
      );
    }

    const [items, total] = await Promise.all([qb.getRawMany(), qb.getCount()]);

    return { items, total, page, limit };
  }

  // Lookup: companies for dropdown
  async searchCompaniesForDropdown(params: {
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page && params.page > 0 ? params.page : 1;
    const limit =
      params.limit && params.limit > 0 ? Math.min(params.limit, 100) : 20;
    const skip = (page - 1) * limit;

    const qb = this.companyRepo
      .createQueryBuilder('c')
      .select([
        'c.id AS id',
        'c.name AS name',
        'c.taxId AS taxId',
        'c.phone AS phone',
        'c.website AS website',
        'c.createdAt AS createdAt',
      ])
      .orderBy('c.created_at', 'DESC')
      .offset(skip)
      .limit(limit);

    if (params.search) {
      const term = `%${params.search.trim().toLowerCase()}%`;
      qb.where('LOWER(c.name) LIKE :term OR LOWER(c.taxId) LIKE :term', {
        term,
      });
    }

    const [items, total] = await Promise.all([qb.getRawMany(), qb.getCount()]);

    return { items, total, page, limit };
  }

  // Lookup: listings for dropdown (optional filter by companyId or userId)
  async searchListingsForDropdown(params: {
    search?: string;
    companyId?: string;
    userId?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page && params.page > 0 ? params.page : 1;
    const limit =
      params.limit && params.limit > 0 ? Math.min(params.limit, 100) : 20;
    const skip = (page - 1) * limit;

    const qb = this.listingRepo
      .createQueryBuilder('l')
      .select([
        'l.id AS id',
        'l.title AS title',
        'l.companyId AS companyId',
        'l.userId AS userId',
        'l.isActive AS isActive',
        'l.isVerified AS isVerified',
        'l.createdAt AS createdAt',
      ])
      .orderBy('l.created_at', 'DESC')
      .offset(skip)
      .limit(limit);

    if (params.companyId) {
      qb.andWhere('l.company_id = :companyId', { companyId: params.companyId });
    }
    if (params.userId) {
      qb.andWhere('l.user_id = :userId', { userId: params.userId });
    }

    if (params.search) {
      const term = `%${params.search.trim().toLowerCase()}%`;
      qb.andWhere('LOWER(l.title) LIKE :term', { term });
    }

    const [items, total] = await Promise.all([qb.getRawMany(), qb.getCount()]);

    return { items, total, page, limit };
  }

  // Record impression for an ad
  async recordImpression(adId: string) {
    const ad = await this.repo.findOne({ where: { id: adId } });
    if (!ad) {
      throw new NotFoundException(`Ad ${adId} not found`);
    }

    await this.repo
      .createQueryBuilder()
      .update(AdSlotAd)
      .set({ impressionsCount: () => 'impressions_count + 1' })
      .where('id = :id', { id: adId })
      .execute();

    return { success: true };
  }

  // Record click for an ad
  async recordClick(adId: string) {
    const ad = await this.repo.findOne({ where: { id: adId } });
    if (!ad) {
      throw new NotFoundException(`Ad ${adId} not found`);
    }

    await this.repo
      .createQueryBuilder()
      .update(AdSlotAd)
      .set({ clicksCount: () => 'clicks_count + 1' })
      .where('id = :id', { id: adId })
      .execute();

    return { success: true };
  }
}
