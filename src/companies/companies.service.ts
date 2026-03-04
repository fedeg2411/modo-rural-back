import {
  Injectable,
  NotFoundException,
  Logger,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from '../entities/company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly repo: Repository<Company>,
    private readonly supabase: SupabaseService,
  ) {}

  async findAll(page = 1, limit = 20, search?: string) {
    const qb = this.repo.createQueryBuilder('c');

    if (search) {
      qb.where('c.name ILIKE :search', { search: `%${search}%` });
    }

    qb.orderBy('c.name', 'ASC')
      .skip((page - 1) * limit)
      .take(Math.min(limit, 100));

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  /**
   * Información completa de la compañía (findOne ya devuelve la entidad). Aquí podríamos enriquecer si hace falta.
   */
  async getCompanyDetails(companyId: string) {
    const company = await this.findOne(companyId);
    return company;
  }

  /**
   * Listados enriquecidos de una compañía para la vista showcase.
   * Devuelve cada listing con: primera imagen (imageUrl), precio (price, currency, discountPercent), categorías (array).
   */
  async getListingsForCompany(companyId: string) {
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
        c.name AS "category",
        lm.url AS "imageUrl"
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
      WHERE l.company_id = $1
      ORDER BY l.created_at DESC;
    `;

    const rows = await this.repo.manager.query(sql, [companyId]);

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
          categories: [],
        };
      }
      if (row.category && !map[row.id].categories.includes(row.category)) {
        map[row.id].categories.push(row.category);
      }
    }

    return Object.values(map);
  }

  /**
   * Listados enriquecidos filtrados por una categoría específica.
   * Mantiene todas las categorías del listing (no solo la filtrada) usando EXISTS para el filtro.
   */
  async getListingsForCompanyByCategory(companyId: string, categoryId: string) {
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
        c.name AS "category",
        lm.url AS "imageUrl"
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
      WHERE l.company_id = $1
        AND EXISTS (
          SELECT 1 FROM public.listing_categories lc2
          WHERE lc2.listing_id = l.id AND lc2.category_id = $2
        )
      ORDER BY l.created_at DESC;
    `;

    const rows = await this.repo.manager.query(sql, [companyId, categoryId]);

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
          categories: [],
        };
      }
      if (row.category && !map[row.id].categories.includes(row.category)) {
        map[row.id].categories.push(row.category);
      }
    }

    return Object.values(map);
  }

  /**
   * Conteo de listings por categoría para una compañía.
   */
  async getListingCategoryCounts(companyId: string) {
    const sql = `
      SELECT 
        c.id,
        c.name,
        COUNT(lc.listing_id) AS count
      FROM public.categories c
      JOIN public.listing_categories lc ON lc.category_id = c.id
      JOIN public.listings l ON l.id = lc.listing_id
      WHERE l.company_id = $1
      GROUP BY c.id, c.name
      ORDER BY c.name;
    `;
    return this.repo.manager.query(sql, [companyId]);
  }

  async uploadLogo(companyId: string, file: any) {
    const company = await this.findOne(companyId);
    if (!file) throw new BadRequestException('file is required');

    const bucket =
      process.env.SUPABASE_COMPANY_LOGOS_BUCKET ||
      process.env.SUPABASE_STORAGE_BUCKET ||
      'company-logos';
    const ext = (file.originalname?.split('.').pop() || '').toLowerCase();
    const safeExt = ext && ext.length <= 8 ? ext : 'png';

    // Generate a unique filename so the CDN/browser always fetches the new file
    const uniqueName = `logo_${Date.now()}_${Math.floor(Math.random() * 1e6)}.${safeExt}`;
    const path = `companies/${companyId}/${uniqueName}`;

    const sb = this.supabase.from(bucket);

    // Upload new logo (unique path)
    const { error } = await sb.upload(path, file.buffer, {
      contentType: file.mimetype || 'image/png',
      cacheControl: '0', // help avoid caching issues
    } as any);
    if (error) throw new BadRequestException(error.message);

    // After successful upload, remove any other files under the company's folder except the newly uploaded one
    try {
      const { data: listData, error: listError } = await sb.list(
        `companies/${companyId}`,
      );
      if (!listError && Array.isArray(listData) && listData.length > 0) {
        const filesToRemove = listData
          .map((f: any) => `companies/${companyId}/${f.name}`)
          .filter((p: string) => p !== path);
        if (filesToRemove.length > 0) {
          await sb.remove(filesToRemove);
        }
      }
    } catch (err) {
      Logger.warn(
        `Failed to cleanup other company logo files for ${companyId}: ${err?.message ?? err}`,
      );
    }

    // try to get a public url (works if bucket is public)
    const pub = sb.getPublicUrl(path);
    const logoUrl = (pub as any)?.data?.publicUrl || path;

    // update company logoUrl and persist (UpdateDateColumn will update updatedAt)
    company.logoUrl = logoUrl;
    await this.repo.save(company);

    return { id: company.id, logoUrl };
  }

  /**
   * Sube y actualiza el banner_url de una compañía en Supabase Storage
   * Guarda el archivo en modo-banners/companies-banners/{companyId}/banner.png
   * Actualiza el campo banner_url en la base de datos
   */
  async uploadBanner(companyId: string, file: any) {
    const company = await this.findOne(companyId);
    if (!file) throw new BadRequestException('file is required');

    const bucket = 'modo-banners';
    const folder = `companies-banners/${companyId}`;

    // Determinar extensión por mimetype o nombre original
    const mime = (file.mimetype || '').toLowerCase();
    const fromNameExt = (
      file.originalname?.split('.').pop() || ''
    ).toLowerCase();
    const ext =
      mime.includes('jpeg') || mime.includes('jpg')
        ? 'jpg'
        : mime.includes('png')
          ? 'png'
          : fromNameExt || 'png';

    const filename = `banner.${ext}`;
    const path = `${folder}/${filename}`;
    const storage = this.supabase.getClient().storage.from(bucket);

    // Subir/actualizar el banner (upsert para sobrescribir si ya existe)
    const { error: uploadError } = await storage.upload(path, file.buffer, {
      contentType: file.mimetype || `image/${ext}`,
      cacheControl: '0',
      upsert: true,
    } as any);
    if (uploadError) throw new BadRequestException(uploadError.message);

    // Obtener URL pública (el bucket debe ser público)
    const { data: publicData } = storage.getPublicUrl(path);
    const publicUrl = publicData?.publicUrl || path; // fallback al path si no está público

    // Guardar URL pública en la compañía (más útil para el frontend)
    company.bannerUrl = publicUrl;
    await this.repo.save(company);
    return { bannerUrl: publicUrl, path, bucket };
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Company not found');
    return item;
  }

  async create(dto: CreateCompanyDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async update(id: string, dto: UpdateCompanyDto) {
    const entity = await this.findOne(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);

    // Delete in the correct order to avoid foreign key constraint violations
    
    // 1. Delete listing favorites for all listings of this company
    try {
      await this.repo.query(
        `DELETE FROM "listing_favorites" WHERE "listing_id" IN (
          SELECT "id" FROM "listings" WHERE "company_id" = $1
        )`,
        [id],
      );
    } catch (err) {
      Logger.warn('Error deleting listing favorites', err.message);
    }

    // 2. Delete all listings for this company
    try {
      await this.repo.query(
        `DELETE FROM "listings" WHERE "company_id" = $1`,
        [id],
      );
    } catch (err) {
      Logger.warn('Error deleting listings', err.message);
    }

    // 3. Delete all ad slot ads for this company
    try {
      await this.repo.query(
        `DELETE FROM "ad_slot_ads" WHERE "company_id" = $1`,
        [id],
      );
    } catch (err) {
      Logger.warn('Error deleting ad_slot_ads', err.message);
    }

    // 4. Delete all ads for this company (if table exists)
    try {
      await this.repo.query(
        `DELETE FROM "ads" WHERE "company_id" = $1`,
        [id],
      );
    } catch (err) {
      Logger.warn('Error deleting ads (table may not exist)', err.message);
    }

    // 5. Remove logo files from storage for this company
    try {
      const bucket =
        process.env.SUPABASE_COMPANY_LOGOS_BUCKET ||
        process.env.SUPABASE_STORAGE_BUCKET ||
        'company-logos';
      const sb = this.supabase.from(bucket);
      const { data: listData, error: listError } = await sb.list(
        `companies/${id}`,
      );
      if (!listError && Array.isArray(listData) && listData.length > 0) {
        const paths = listData.map((f: any) => `companies/${id}/${f.name}`);
        await sb.remove(paths);
      }
    } catch (err) {
      Logger.warn('Failed to cleanup storage for company', id, err);
    }

    // 6. Finally, delete the company
    await this.repo.remove(entity);
    return { id };
  }

  async addUser(companyId: string, userId: string) {
    // ensure company exists
    await this.findOne(companyId);
    // Check if user already belongs to this specific company
    const existing = await this.repo.query(
      `SELECT 1 FROM public.users_companies WHERE company_id = $1 AND auth_user_id = $2 LIMIT 1`,
      [companyId, userId],
    );
    if (existing && existing.length > 0) {
      throw new ConflictException('El usuario ya pertenece a esta compañía');
    }
    // Insert using 'auth_user_id' column (current schema uses auth_user_id)
    // Allow multiple companies per user
    await this.repo.query(
      `INSERT INTO public.users_companies (company_id, auth_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [companyId, userId],
    );
    return { companyId, userId };
  }

  async removeUser(companyId: string, userId: string) {
    await this.findOne(companyId);
    await this.repo.query(
      `DELETE FROM public.users_companies WHERE company_id = $1 AND auth_user_id = $2`,
      [companyId, userId],
    );
    return { companyId, userId };
  }

  // List users belonging to a company
  async listUsers(companyId: string) {
    await this.findOne(companyId);
    const rows = await this.repo.query(
      `SELECT u.email, u.name, u.phone, u.role, u.created_at, u.auth_user_id
       FROM public.users u
       JOIN public.users_companies uc ON uc.auth_user_id = u.auth_user_id
       WHERE uc.company_id = $1
       ORDER BY u.name ASC`,
      [companyId],
    );
    return rows;
  }

  // List companies for a given user
  async listCompaniesForUser(userAuthId: string) {
    const rows = await this.repo.query(
      `SELECT c.*
       FROM public.companies c
       JOIN public.users_companies uc ON uc.company_id = c.id
       WHERE uc.auth_user_id = $1
       ORDER BY c.name ASC`,
      [userAuthId],
    );
    return rows;
  }

  // Get exactly one company for user (enforced logically). Returns null if none.
  async getCompanyForUser(
    userAuthId: string,
  ): Promise<Partial<Company> | null> {
    const rows = await this.listCompaniesForUser(userAuthId);
    return Array.isArray(rows) && rows.length > 0
      ? (rows[0] as Partial<Company>)
      : null;
  }

  // Upsert the user's single company: if none, create and link; if exists, update
  async upsertMyCompany(
    userAuthId: string,
    dto: CreateCompanyDto,
  ): Promise<Company> {
    const current = (await this.getCompanyForUser(
      userAuthId,
    )) as Partial<Company> | null;
    if (!current) {
      const created: Company = (await this.create(dto)) as any;
      await this.repo.query(
        `INSERT INTO public.users_companies (company_id, auth_user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [created.id, userAuthId],
      );
      return created;
    }
    // Update existing
    const entity = await this.findOne(current.id as string);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  // Update company for authenticated user (must belong to it)
  async updateCompanyForUser(
    userAuthId: string,
    dto: UpdateCompanyDto,
  ): Promise<Company> {
    const company = await this.getCompanyForUser(userAuthId);
    if (!company) {
      throw new NotFoundException('El usuario no tiene una compañía asociada');
    }
    const entity = await this.findOne(company.id as string);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  // Verify if user belongs to a company
  async verifyCompanyMembership(
    companyId: string,
    userAuthId: string,
  ): Promise<{ isMember: boolean }> {
    const result = await this.repo.query(
      `SELECT 1 FROM public.users_companies
       WHERE company_id = $1 AND auth_user_id = $2
       LIMIT 1`,
      [companyId, userAuthId],
    );
    return {
      isMember: Array.isArray(result) && result.length > 0,
    };
  }

  // Debug helper: list columns of users_companies
  async getUsersCompaniesSchema() {
    const rows = await this.repo.query(
      `SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users_companies' ORDER BY ordinal_position`,
    );
    return rows;
  }
}
