import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Listing } from '../entities/listing.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
    @InjectRepository(Listing)
    private readonly listingsRepo: Repository<Listing>,
  ) {}

  async create(dto: CreateUserDto) {
    const user = this.repo.create(dto as any);
    return this.repo.save(user);
  }

  async findAll(page = 1, limit = 20) {
    // Basic paging with optional search or email filter will be handled by controller
    const qb = this.repo.createQueryBuilder('u');
    qb.orderBy('u.created_at', 'DESC');
    qb.skip((page - 1) * limit).take(Math.min(limit, 100));

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  // Find users with optional generic search (name/email/phone) or exact email filter
  async findWithFilters(opts: {
    page?: number;
    limit?: number;
    search?: string;
    email?: string;
  }) {
    const page = Math.max(1, opts.page || 1);
    const limit = Math.min(100, Math.max(1, opts.limit || 20));

    const qb = this.repo.createQueryBuilder('u');

    if (opts.email) {
      qb.andWhere('LOWER(u.email) = LOWER(:email)', { email: opts.email });
    }

    if (opts.search) {
      const s = `%${opts.search.toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(u.name) LIKE :s OR LOWER(u.email) LIKE :s OR LOWER(u.phone) LIKE :s OR LOWER(u.last_name) LIKE :s OR LOWER(u.location) LIKE :s)',
        { s },
      );
    }

    // No usar leftJoinAndSelect con roleLimit porque causa problemas con TypeORM
    qb.orderBy('u.created_at', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  // Lightweight search for autocomplete: returns minimal fields
  async searchSuggestions(q: string, limit = 10) {
    const s = `%${(q || '').toLowerCase()}%`;
    const rows = await this.repo
      .createQueryBuilder('u')
      .select(['u.auth_user_id AS id', 'u.name', 'u.email'])
      .where('LOWER(u.name) LIKE :s OR LOWER(u.email) LIKE :s', { s })
      .orderBy('u.name', 'ASC')
      .limit(Math.min(50, Math.max(1, limit)))
      .getRawMany();
    return rows;
  }

  async findOne(id: string) {
    // Lookup by current primary key: auth_user_id
    // No usar relations: ['roleLimit'] porque causa problemas con TypeORM
    const u = await this.repo.findOne({
      where: { authUserId: id },
    });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  /**
   * Verifica si el usuario es administrador
   * Devuelve { isAdmin: boolean }
   */
  async checkAdminStatus(authUserId: string): Promise<{ isAdmin: boolean }> {
    const user = await this.repo.findOne({ where: { authUserId } });
    return {
      isAdmin: user?.role === 'administrador',
    };
  }

  async update(id: string, dto: UpdateUserDto) {
    const u = await this.findOne(id);
    Object.assign(u, dto);
    return this.repo.save(u);
  }

  async remove(id: string) {
    const u = await this.findOne(id);
    await this.repo.remove(u);
    return { id };
  }

  // Cambiar rol de usuario (solo admin)
  async changeRole(
    actorAuthUserId: string,
    targetUserId: string,
    role: User['role'],
  ) {
    const actor = await this.repo.findOne({
      where: { authUserId: actorAuthUserId },
    });
    if (!actor || actor.role !== 'administrador') {
      throw new ForbiddenException('Solo administradores pueden cambiar roles');
    }
    const target = await this.findOne(targetUserId);
    target.role = role;
    await this.repo.save(target as any);
    return target;
  }

  /**
   * Asignar rol a un usuario (solo admin)
   * Cambia el role del usuario que automáticamente vincula con la tabla role_limits
   */
  async setUserRoleLimit(
    actorAuthUserId: string,
    targetUserId: string,
    role: string,
  ) {
    if (!targetUserId || targetUserId === 'undefined') {
      throw new BadRequestException('userId es requerido');
    }
    if (!role || typeof role !== 'string') {
      throw new BadRequestException('role es requerido');
    }
    const actor = await this.repo.findOne({
      where: { authUserId: actorAuthUserId },
    });
    if (!actor || actor.role !== 'administrador') {
      throw new ForbiddenException('Solo administradores pueden cambiar roles');
    }
    const target = await this.findOne(targetUserId);
    target.role = role as any;
    return this.repo.save(target);
  }

  /**
   * Asignar rol a un usuario desde procesos internos (sin validar admin)
   */
  async setUserRoleLimitSystem(targetUserId: string, role: string) {
    if (!targetUserId || targetUserId === 'undefined') {
      throw new BadRequestException('userId es requerido');
    }
    if (!role || typeof role !== 'string') {
      throw new BadRequestException('role es requerido');
    }
    const target = await this.findOne(targetUserId);
    target.role = role as any;
    return this.repo.save(target);
  }

  /**
   * Obtener el roleLimit del usuario (basado en su role)
   */
  async getUserRoleLimit(userId: string) {
    const user = await this.findOne(userId);
    return user.roleLimit || null;
  }

  /**
   * Listar todos los usuarios con su roleLimit asignado
   * Usamos raw query para evitar problemas con la relación ManyToOne
   */
  async findAllWithLimits(page = 1, limit = 20) {
    const offset = (page - 1) * Math.min(limit, 100);
    const take = Math.min(limit, 100);

    // Raw SQL para obtener usuarios con sus límites de rol
    const query = `
      SELECT 
        u.auth_user_id as "authUserId",
        u.email,
        u.name,
        u.last_name as "lastName",
        u.location,
        u.phone,
        u.role,
        u.created_at as "createdAt",
        rl.max_listings as "maxListings",
        rl.max_contact_requests as "maxContactRequests",
        rl.max_media_per_listing as "maxMediaPerListing",
        rl.can_verify_listings as "canVerifyListings",
        rl.whatsapp_listening as "whatsappListening",
        rl.can_access_admin as "canAccessAdmin"
      FROM users u
      LEFT JOIN role_limits rl ON u.role = rl.role
      ORDER BY u.created_at DESC
      LIMIT $1 OFFSET $2
    `;

    const countQuery = `SELECT COUNT(*) FROM users`;

    const [items, countResult] = await Promise.all([
      this.repo.query(query, [take, offset]),
      this.repo.query(countQuery),
    ]);

    const total = parseInt(countResult[0].count, 10);

    // Formatear los items para incluir roleLimit como objeto anidado
    const formattedItems = items.map((item: any) => ({
      authUserId: item.authUserId,
      email: item.email,
      name: item.name,
      lastName: item.lastName,
      location: item.location,
      phone: item.phone,
      role: item.role,
      createdAt: item.createdAt,
      roleLimit:
        item.maxListings !== null
          ? {
              role: item.role,
              maxListings: item.maxListings,
              maxContactRequests: item.maxContactRequests,
              maxMediaPerListing: item.maxMediaPerListing,
              canVerifyListings: item.canVerifyListings,
              whatsappListening: item.whatsappListening,
              canAccessAdmin: item.canAccessAdmin,
            }
          : null,
    }));

    return { items: formattedItems, total, page, limit };
  }

  // Obtener publicaciones (listings) de un usuario por su id (soporta auth_user_id y legacy id)
  async getListingsForUser(
    userId: string,
    page = 1,
    limit = 10,
    includeInactive = false,
  ) {
    const pageN = Math.max(1, page || 1);
    const lim = Math.min(100, Math.max(1, limit || 10));

    // userId here corresponds to listings.user_id which stores the auth user id
    const qb = this.listingsRepo
      .createQueryBuilder('l')
      .where('l.userId = :userId', { userId });
    if (!includeInactive) qb.andWhere('l.isActive = true');
    qb.orderBy('l.createdAt', 'DESC')
      .skip((pageN - 1) * lim)
      .take(lim);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page: pageN, limit: lim };
  }

  // Permite al propietario desactivar o activar su publicación
  async setListingActiveState(
    ownerAuthUserId: string,
    listingId: string,
    isActive: boolean,
  ) {
    const listing = await this.listingsRepo.findOne({
      where: { id: listingId },
    });
    if (!listing) throw new Error('Listing not found');
    if (listing.userId !== ownerAuthUserId)
      throw new Error('Not the owner of the listing');
    listing.isActive = isActive;
    await this.listingsRepo.save(listing as any);
    return listing;
  }
}
