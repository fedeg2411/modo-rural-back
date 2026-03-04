import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleLimit } from '../entities/role-limit.entity';
import { CreateRoleLimitDto } from './dto/create-role-limit.dto';
import { UpdateRoleLimitDto } from './dto/update-role-limit.dto';
import { getRepository } from 'typeorm';

@Injectable()
export class RoleLimitsService {
  constructor(
    @InjectRepository(RoleLimit)
    private readonly repo: Repository<RoleLimit>,
  ) {}

  /**
   * Obtener límites de un rol específico
   */
  async findByRole(role: string): Promise<RoleLimit> {
    const limits = await this.repo.findOne({ where: { role } });
    if (!limits) {
      throw new NotFoundException(`Role limits not found for role: ${role}`);
    }
    return limits;
  }

  /**
   * Validar si el usuario puede crear una publicación más
   * Devuelve: { canCreate: boolean, currentCount: number, maxAllowed: number, remaining: number }
   */
  async canCreateListing(role: string, currentCount: number) {
    const limits = await this.findByRole(role);
    const maxAllowed = limits.maxListings ?? 0;
    const canCreate = currentCount < maxAllowed;
    const remaining = Math.max(0, maxAllowed - currentCount);

    return {
      canCreate,
      currentCount,
      maxAllowed,
      remaining,
    };
  }

  /**
   * Validar si el usuario puede enviar otra solicitud de contacto
   */
  async canSendContactRequest(role: string, currentCount: number) {
    const limits = await this.findByRole(role);
    const maxAllowed = limits.maxContactRequests ?? 0;
    const canSend = currentCount < maxAllowed;
    const remaining = Math.max(0, maxAllowed - currentCount);

    return {
      canSend,
      currentCount,
      maxAllowed,
      remaining,
    };
  }

  /**
   * Validar si el usuario puede subir más archivos a una publicación
   */
  async canUploadMedia(role: string, currentMediaCount: number) {
    const limits = await this.findByRole(role);
    const maxAllowed = limits.maxMediaPerListing ?? 0;
    const canUpload = currentMediaCount < maxAllowed;
    const remaining = Math.max(0, maxAllowed - currentMediaCount);

    return {
      canUpload,
      currentCount: currentMediaCount,
      maxAllowed,
      remaining,
    };
  }

  /**
   * Obtener información del plan del usuario junto con límites de media
   * Devuelve: plan details + media upload limits
   */
  async getUserPlanWithMediaLimits(userRole: string) {
    const limits = await this.findByRole(userRole);

    return {
      plan: {
        role: limits.role,
        name: this.formatRoleName(limits.role),
        primaryColor: limits.primaryColor,
        bgGradient: limits.bgGradient,
        iconName: limits.iconName,
        price: limits.price,
      },
      limits: {
        maxListings: limits.maxListings,
        maxMediaPerListing: limits.maxMediaPerListing,
        maxContactRequests: limits.maxContactRequests,
        canVerifyListings: limits.canVerifyListings,
        whatsappListening: limits.whatsappListening,
        canAccessAdmin: limits.canAccessAdmin,
      },
      features: {
        canVerifyListings: limits.canVerifyListings,
        whatsappListening: limits.whatsappListening,
        canAccessAdmin: limits.canAccessAdmin,
      },
    };
  }

  /**
   * Obtener solo la información del plan para mostrar en la publicación
   * Devuelve: solo plan details (sin límites ni features)
   */
  async getPlanInfoForListing(userRole: string) {
    const limits = await this.findByRole(userRole);

    return {
      plan: {
        role: limits.role,
        name: this.formatRoleName(limits.role),
        primaryColor: limits.primaryColor,
        bgGradient: limits.bgGradient,
        iconName: limits.iconName,
        price: limits.price,
      },
    };
  }

  private formatRoleName(role: string): string {
    return role
      .replace(/_/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Verificar permisos especiales del rol
   */
  async checkPermissions(role: string) {
    const limits = await this.findByRole(role);
    return {
      canVerifyListings: limits.canVerifyListings,
      whatsappListening: limits.whatsappListening,
      canAccessAdmin: limits.canAccessAdmin,
    };
  }

  /**
   * CRUD básico (admin)
   */
  async findAll(): Promise<RoleLimit[]> {
    return this.repo.find({ order: { role: 'ASC' } });
  }

  async create(dto: CreateRoleLimitDto): Promise<RoleLimit> {
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  async update(role: string, dto: UpdateRoleLimitDto): Promise<RoleLimit> {
    const entity = await this.findByRole(role);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(role: string): Promise<{ role: string }> {
    const entity = await this.findByRole(role);
    await this.repo.remove(entity);
    return { role };
  }

  /**
   * Obtener el estado actual del usuario con todos los contadores
   * - pending contact requests
   * - established contacts
   * - total listings
   * - role limits asignados
   */
  async getUserStatus(userId: string) {
    try {
      // Obtener información del usuario
      const userQuery = `
        SELECT u.role FROM public.users u WHERE u.auth_user_id = $1
      `;
      const [user] = await this.repo.query(userQuery, [userId]);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      const userRole = user.role;

      // Obtener límites del rol
      const limits = await this.findByRole(userRole);

      // Contar contact requests pending
      const pendingContactsQuery = `
        SELECT COUNT(*) as count FROM public.contact_requests 
        WHERE requester_user_id = $1 AND status = 'pending'
      `;
      const [pendingResult] = await this.repo.query(pendingContactsQuery, [
        userId,
      ]);
      const pendingContactRequests = parseInt(pendingResult?.count || '0', 10);

      // Contar contactos establecidos
      const establishedContactsQuery = `
        SELECT COUNT(*) as count FROM public.user_contacts 
        WHERE owner_user_id = $1 AND is_blocked = false
      `;
      const [contactsResult] = await this.repo.query(establishedContactsQuery, [
        userId,
      ]);
      const establishedContacts = parseInt(contactsResult?.count || '0', 10);

      // Contar listings del usuario
      const listingsQuery = `
        SELECT COUNT(*) as count FROM public.listings 
        WHERE user_id = $1
      `;
      const [listingsResult] = await this.repo.query(listingsQuery, [userId]);
      const totalListings = parseInt(listingsResult?.count || '0', 10);

      return {
        user: {
          id: userId,
          role: userRole,
        },
        usage: {
          pendingContactRequests: {
            current: pendingContactRequests,
            limit: limits.maxContactRequests || 0,
            remaining: Math.max(
              0,
              (limits.maxContactRequests || 0) - pendingContactRequests,
            ),
          },
          establishedContacts: {
            current: establishedContacts,
            // No hay límite para contactos establecidos, solo para requests
          },
          listings: {
            current: totalListings,
            limit: limits.maxListings || 0,
            remaining: Math.max(0, (limits.maxListings || 0) - totalListings),
          },
          mediaPerListing: {
            limit: limits.maxMediaPerListing || 0,
          },
        },
        limits: {
          maxListings: limits.maxListings,
          maxContactRequests: limits.maxContactRequests,
          maxMediaPerListing: limits.maxMediaPerListing,
          canVerifyListings: limits.canVerifyListings,
          whatsappListening: limits.whatsappListening,
          canAccessAdmin: limits.canAccessAdmin,
        },
      };
    } catch (error) {
      throw new NotFoundException(
        `Error fetching user status: ${error.message}`,
      );
    }
  }
}
