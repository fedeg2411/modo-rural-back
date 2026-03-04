import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banner } from '../entities/banner.entity';
import { User } from '../entities/user.entity';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner) private readonly repo: Repository<Banner>,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {}

  private async assertAdmin(authUserId?: string) {
    if (!authUserId) throw new ForbiddenException('Auth required');
    const user = await this.usersRepo.findOne({ where: { authUserId } });
    if (!user || user.role !== 'administrador') {
      throw new ForbiddenException(
        'Solo administradores pueden modificar banners',
      );
    }
  }

  async create(dto: CreateBannerDto, authUserId: string) {
    await this.assertAdmin(authUserId);
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    size?: 'ancho' | 'corto' | 'mobile';
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));

    const qb = this.repo
      .createQueryBuilder('b')
      .orderBy('b.created_at', 'DESC');
    if (params.size) qb.where('b.size = :size', { size: params.size });
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: string) {
    const banner = await this.repo.findOne({ where: { id } });
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }

  async update(id: string, dto: UpdateBannerDto, authUserId: string) {
    await this.assertAdmin(authUserId);
    const banner = await this.findOne(id);
    Object.assign(banner, dto);
    return this.repo.save(banner);
  }

  async remove(id: string, authUserId: string) {
    await this.assertAdmin(authUserId);
    const banner = await this.findOne(id);
    await this.repo.remove(banner);
    return { id };
  }
}
