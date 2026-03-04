import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListingPrice } from '../entities/listing-price.entity';
import { CreateListingPriceDto } from './dto/create-listing-price.dto';
import { UpdateListingPriceDto } from './dto/update-listing-price.dto';

@Injectable()
export class ListingPriceService {
  constructor(
    @InjectRepository(ListingPrice)
    private readonly repo: Repository<ListingPrice>,
  ) {}

  async create(dto: CreateListingPriceDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async update(id: string, dto: UpdateListingPriceDto) {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Listing price not found');
    return item;
  }

  async findByListing(listingId: string) {
    return this.repo.find({
      where: { listingId },
      order: { createdAt: 'DESC' },
    });
  }

  async currentForListing(listingId: string) {
    const latest = await this.repo.findOne({
      where: { listingId },
      order: { createdAt: 'DESC' },
    });
    if (!latest) throw new NotFoundException('No price for listing');
    return latest;
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { id };
  }
}
