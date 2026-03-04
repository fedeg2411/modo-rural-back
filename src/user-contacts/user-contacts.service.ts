import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserContact } from '../entities/user-contact.entity';
import { UpsertUserContactDto } from './dto/upsert-user-contact.dto';

@Injectable()
export class UserContactsService {
  constructor(
    @InjectRepository(UserContact)
    private readonly repo: Repository<UserContact>,
  ) {}

  ensureOwner(authUserId: string, ownerUserId: string) {
    if (authUserId !== ownerUserId)
      throw new ForbiddenException(
        'Solo puedes administrar tus propios contactos',
      );
  }

  async list(
    ownerUserId: string,
    includeBlocked = false,
    page = 1,
    limit = 50,
  ) {
    const qb = this.repo
      .createQueryBuilder('uc')
      .where('uc.ownerUserId = :ownerUserId', { ownerUserId })
      .orderBy('uc.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    if (!includeBlocked) qb.andWhere('uc.isBlocked = false');
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async upsert(ownerUserId: string, dto: UpsertUserContactDto) {
    const existing = await this.repo.findOne({
      where: { ownerUserId, contactUserId: dto.contactUserId },
    });
    if (existing) {
      existing.labels = dto.labels ?? existing.labels;
      if (typeof dto.isBlocked === 'boolean')
        existing.isBlocked = dto.isBlocked;
      return this.repo.save(existing);
    }
    const entity = this.repo.create({
      ownerUserId,
      contactUserId: dto.contactUserId,
      labels: dto.labels ?? null,
      isBlocked: !!dto.isBlocked,
    });
    return this.repo.save(entity);
  }

  async remove(ownerUserId: string, contactUserId: string) {
    const res = await this.repo.delete({ ownerUserId, contactUserId });
    return { affected: res.affected ?? 0 };
  }
}
