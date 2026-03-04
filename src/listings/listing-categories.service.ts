import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingCategory } from '../entities/listing-category.entity';

@Injectable()
export class ListingCategoriesService {
  constructor(
    @InjectRepository(ListingCategory)
    private readonly repo: Repository<ListingCategory>,
  ) {}

  async create(listingId: string, categoryId: string) {
    const exists = await this.repo.findOne({
      where: { listingId, categoryId },
    });
    if (exists) return exists;
    const entity = this.repo.create({ listingId, categoryId } as any);
    return this.repo.save(entity);
  }

  async findByListing(listingId: string) {
    return this.repo.find({ where: { listingId }, relations: ['category'] });
  }

  async remove(listingId: string, categoryId: string) {
    const e = await this.repo.findOne({ where: { listingId, categoryId } });
    if (!e) throw new NotFoundException('ListingCategory not found');
    await this.repo.remove(e);
    return { listingId, categoryId };
  }
}
