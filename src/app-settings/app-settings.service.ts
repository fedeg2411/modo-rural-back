import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppSetting } from '../entities/app-setting.entity';
import { User } from '../entities/user.entity';
import { CreateAppSettingDto } from './dto/create-app-setting.dto';
import { UpdateAppSettingDto } from './dto/update-app-setting.dto';

@Injectable()
export class AppSettingsService {
  constructor(
    @InjectRepository(AppSetting) private readonly repo: Repository<AppSetting>,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {}

  private async assertAdmin(authUserId?: string) {
    if (!authUserId) throw new ForbiddenException('Auth required');
    const user = await this.usersRepo.findOne({ where: { authUserId } });
    if (!user || user.role !== 'administrador') {
      throw new ForbiddenException(
        'Solo administradores pueden modificar la configuración',
      );
    }
  }

  async create(dto: CreateAppSettingDto, authUserId: string) {
    await this.assertAdmin(authUserId);
    const entity = this.repo.create(dto as any);
    return this.repo.save(entity);
  }

  async findAll() {
    return this.repo.find();
  }

  async findOne(key: string) {
    const s = await this.repo.findOne({ where: { key } });
    if (!s) throw new NotFoundException('Setting not found');
    return s;
  }

  async update(key: string, dto: UpdateAppSettingDto, authUserId: string) {
    await this.assertAdmin(authUserId);
    const setting = await this.repo.findOne({ where: { key } });
    if (!setting) throw new NotFoundException('Setting not found');
    Object.assign(setting, dto);
    return this.repo.save(setting);
  }

  async remove(key: string, authUserId: string) {
    await this.assertAdmin(authUserId);
    const setting = await this.repo.findOne({ where: { key } });
    if (!setting) throw new NotFoundException('Setting not found');
    await this.repo.remove(setting);
    return { key };
  }
}
