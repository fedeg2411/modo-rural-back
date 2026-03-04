import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { ListingView } from '../entities/listing-view.entity';
import { CreateListingViewDto } from './dto/create-listing-view.dto';

@Injectable()
export class ListingViewsService {
  constructor(
    @InjectRepository(ListingView)
    private readonly repo: Repository<ListingView>,
  ) {}

  /**
   * Obtener todas las vistas de una publicación
   */
  async findAllByListing(listingId: string, limit = 100) {
    return this.repo.find({
      where: { listingId },
      order: { viewedAt: 'DESC' },
      take: Math.min(limit, 1000),
    });
  }

  /**
   * Obtener todas las vistas de un usuario
   */
  async findAllByUser(userId: string, limit = 100) {
    return this.repo.find({
      where: { userId },
      order: { viewedAt: 'DESC' },
      take: Math.min(limit, 1000),
      relations: ['listing'],
    });
  }

  /**
   * Obtener vistas de una publicación en las últimas X horas
   */
  async findRecentByListing(listingId: string, hoursAgo: number) {
    const threshold = new Date();
    threshold.setHours(threshold.getHours() - hoursAgo);
    return this.repo.find({
      where: {
        listingId,
        viewedAt: MoreThan(threshold),
      },
      order: { viewedAt: 'DESC' },
    });
  }

  /**
   * Contar vistas totales de una publicación
   */
  async countByListing(listingId: string): Promise<number> {
    return this.repo.count({ where: { listingId } });
  }

  /**
   * Contar vistas recientes de una publicación (últimas X horas)
   */
  async countRecentByListing(
    listingId: string,
    hoursAgo: number,
  ): Promise<number> {
    const threshold = new Date();
    threshold.setHours(threshold.getHours() - hoursAgo);
    return this.repo.count({
      where: {
        listingId,
        viewedAt: MoreThan(threshold),
      },
    });
  }

  /**
   * Obtener una vista por id
   */
  async findOne(id: string) {
    const view = await this.repo.findOne({
      where: { id },
      relations: ['listing'],
    });
    if (!view) throw new NotFoundException('Vista no encontrada');
    return view;
  }

  /**
   * Registrar una nueva vista
   */
  async create(dto: CreateListingViewDto) {
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  /**
   * Eliminar una vista por id
   */
  async remove(id: string) {
    const view = await this.repo.findOne({ where: { id } });
    if (!view) throw new NotFoundException('Vista no encontrada');
    await this.repo.remove(view);
    return { id, message: 'Vista eliminada' };
  }

  /**
   * Eliminar todas las vistas de una publicación (admin)
   */
  async removeAllByListing(listingId: string) {
    const views = await this.repo.find({ where: { listingId } });
    await this.repo.remove(views);
    return { listingId, count: views.length, message: 'Vistas eliminadas' };
  }

  /**
   * Eliminar todas las vistas de un usuario
   */
  async removeAllByUser(userId: string) {
    const views = await this.repo.find({ where: { userId } });
    await this.repo.remove(views);
    return { userId, count: views.length, message: 'Vistas eliminadas' };
  }

  /**
   * Obtener las últimas N publicaciones vistas por un usuario
   */
  async findLatestByUser(userId: string, limit = 10) {
    return this.repo.find({
      where: { userId },
      relations: ['listing', 'listing.media', 'listing.prices'],
      order: { viewedAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }
}
