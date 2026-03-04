import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../entities/lead.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly repo: Repository<Lead>,
  ) {}

  async create(dto: CreateLeadDto) {
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Lead not found');
    return item;
  }

  async findByListing(listingId: string) {
    return this.repo.find({
      where: { listingId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByCompany(companyId: string) {
    return this.repo.find({
      relations: ['listing'],
      where: { listing: { companyId } as any },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, dto: UpdateLeadDto) {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { id };
  }
}
