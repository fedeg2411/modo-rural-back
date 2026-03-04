import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingFinancing } from '../entities/listing-financing.entity';
import { CreateListingFinancingDto } from './dto/create-listing-financing.dto';
import { UpdateListingFinancingDto } from './dto/update-listing-financing.dto';

@Injectable()
export class ListingFinancingService {
  constructor(
    @InjectRepository(ListingFinancing)
    private readonly repo: Repository<ListingFinancing>,
  ) {}

  async create(dto: CreateListingFinancingDto) {
    // Upsert: if a financing exists for the listing, update it
    const existing = await this.repo.findOne({
      where: { listingId: dto.listingId },
    });
    if (existing) {
      Object.assign(existing, dto);
      return this.repo.save(existing);
    }
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async updateByListing(listingId: string, dto: UpdateListingFinancingDto) {
    // Upsert behavior: if there's no financing yet for this listing, create it
    const item = await this.repo.findOne({ where: { listingId } });
    if (!item) {
      const created = this.repo.create({ listingId, ...(dto as any) });
      return this.repo.save(created);
    }
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async findByListing(listingId: string) {
    return this.repo.find({ where: { listingId } });
  }

  async removeByListing(listingId: string) {
    const item = await this.repo.findOne({ where: { listingId } });
    if (!item) throw new NotFoundException('Financing not found for listing');
    await this.repo.remove(item);
    return { listingId };
  }
}
