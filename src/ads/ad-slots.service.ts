import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdSlot } from '../entities/ad-slot.entity';
import { CreateAdSlotDto } from './dto/create-ad-slot.dto';
import { UpdateAdSlotDto } from './dto/update-ad-slot.dto';

@Injectable()
export class AdSlotsService {
  constructor(
    @InjectRepository(AdSlot)
    private readonly repo: Repository<AdSlot>,
  ) {}

  async findAll() {
    return this.repo.find();
  }

  async findOneByKey(key: string) {
    const slot = await this.repo.findOne({ where: { key } });
    if (!slot) throw new NotFoundException(`Ad slot with key ${key} not found`);
    return slot;
  }

  async create(dto: CreateAdSlotDto) {
    const exists = await this.repo.findOne({ where: { key: dto.key } });
    if (exists) {
      throw new BadRequestException(
        `Ad slot with key ${dto.key} already exists`,
      );
    }

    const slot = this.repo.create({
      key: dto.key,
      name: dto.label,
      description: null,
      isActive: true,
      durationMs: dto.durationMs || 5000,
      adUbication: dto.adUbication || 'ad_slot',
    });
    return this.repo.save(slot);
  }

  async update(key: string, dto: UpdateAdSlotDto) {
    const slot = await this.findOneByKey(key);

    if (dto.key && dto.key !== slot.key) {
      const exists = await this.repo.findOne({ where: { key: dto.key } });
      if (exists) {
        throw new BadRequestException(
          `Ad slot with key ${dto.key} already exists`,
        );
      }
    }

    if (dto.key) slot.key = dto.key;
    if (dto.label) slot.name = dto.label;
    if (dto.durationMs !== undefined) slot.durationMs = dto.durationMs;
    if (dto.adUbication !== undefined) slot.adUbication = dto.adUbication;

    return this.repo.save(slot);
  }

  async delete(key: string) {
    const slot = await this.findOneByKey(key);
    await this.repo.remove(slot);
    return { success: true };
  }
}
