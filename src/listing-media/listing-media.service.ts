import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingMedia } from '../entities/listing-media.entity';
import { CreateListingMediaDto } from './dto/create-listing-media.dto';

@Injectable()
export class ListingMediaService {
  constructor(
    @InjectRepository(ListingMedia)
    private readonly repo: Repository<ListingMedia>,
  ) {}

  async findByListing(listingId: string) {
    return this.repo.find({
      where: { listingId },
      order: { sortOrder: 'ASC' },
    });
  }

  async create(dto: CreateListingMediaDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Media not found');
    await this.repo.remove(item);
    return { id };
  }
}
