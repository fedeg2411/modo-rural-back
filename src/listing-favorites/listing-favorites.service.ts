import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingFavorite } from '../entities/listing-favorite.entity';
import { CreateListingFavoriteDto } from './dto/create-listing-favorite.dto';

@Injectable()
export class ListingFavoritesService {
  constructor(
    @InjectRepository(ListingFavorite)
    private readonly repo: Repository<ListingFavorite>,
  ) {}

  /**
   * Obtener todos los favoritos de un usuario (con o sin relaciones)
   */
  async findAllByUser(userId: string, includeListings = true) {
    if (includeListings) {
      return this.repo.find({
        where: { userId },
        relations: ['listing', 'listing.media', 'listing.prices'],
        order: { createdAt: 'DESC' },
      });
    }
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  /**
   * Obtener todos los favoritos de una publicación (usuarios que la marcaron)
   */
  async findAllByListing(listingId: string) {
    return this.repo.find({
      where: { listingId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Obtener un favorito específico por id
   */
  async findOne(id: string) {
    const fav = await this.repo.findOne({
      where: { id },
      relations: ['listing'],
    });
    if (!fav) throw new NotFoundException('Favorito no encontrado');
    return fav;
  }

  /**
   * Verificar si un usuario ya marcó una publicación como favorita
   */
  async exists(userId: string, listingId: string): Promise<boolean> {
    const count = await this.repo.count({ where: { userId, listingId } });
    return count > 0;
  }

  /**
   * Crear favorito (idempotente: si ya existe, lo devuelve)
   */
  async create(dto: CreateListingFavoriteDto) {
    const existing = await this.repo.findOne({
      where: { userId: dto.userId, listingId: dto.listingId },
    });
    if (existing) return existing;
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  /**
   * Eliminar favorito por id
   */
  async remove(id: string) {
    const fav = await this.repo.findOne({ where: { id } });
    if (!fav) throw new NotFoundException('Favorito no encontrado');
    await this.repo.remove(fav);
    return { id, message: 'Favorito eliminado' };
  }

  /**
   * Eliminar favorito por userId + listingId
   */
  async removeByUserAndListing(userId: string, listingId: string) {
    const fav = await this.repo.findOne({ where: { userId, listingId } });
    if (!fav) throw new NotFoundException('Favorito no encontrado');
    await this.repo.remove(fav);
    return { userId, listingId, message: 'Favorito eliminado' };
  }

  /**
   * Obtener los últimos N favoritos de un usuario
   */
  async findLatestByUser(userId: string, limit = 10) {
    return this.repo.find({
      where: { userId },
      relations: ['listing', 'listing.media', 'listing.prices'],
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }
}
