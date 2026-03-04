import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly repo: Repository<Category>,
    private readonly supabase: SupabaseService,
  ) {}

  async create(dto: CreateCategoryDto) {
    let depth = 0;
    if (dto.parentId) {
      const parent = await this.repo.findOne({ where: { id: dto.parentId } });
      if (parent) {
        depth = parent.depth + 1;
      }
    }
    const entity = this.repo.create({ ...dto, depth });
    return this.repo.save(entity);
  }

  async findAll(params: {
    parentId?: string;
    q?: string;
    page?: number;
    limit?: number;
    all?: boolean;
  }) {
    let { parentId, q, page = 1, limit = 20, all = false } = params;
    // Treat string 'null' or empty string as actual null (common from query params)
    if (
      typeof parentId === 'string' &&
      (parentId === 'null' || parentId.trim() === '')
    ) {
      parentId = null as any;
    }
    const qb = this.repo.createQueryBuilder('c');

    // Si `all=true`, no filtramos por parentId - traemos TODO
    if (!all) {
      if (parentId === null) {
        qb.where('c.parentId IS NULL');
      } else if (parentId) {
        qb.where('c.parentId = :parentId', { parentId });
      }
    }

    if (q) {
      qb.andWhere('(c.name ILIKE :q OR c.slug ILIKE :q)', { q: `%${q}%` });
    }

    qb.orderBy('c.depth', 'ASC').addOrderBy('c.name', 'ASC');
    qb.take(limit).skip((page - 1) * limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException('Category not found');
    return entity;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const entity = await this.findOne(id);

    // Si se actualiza el icon_url, eliminar el anterior de Supabase
    if (
      dto.iconUrl !== undefined &&
      dto.iconUrl !== entity.iconUrl &&
      entity.iconUrl
    ) {
      await this.deleteIconFromSupabase(entity.iconUrl);
    }

    Object.assign(entity, dto);

    // Recalcular depth si cambió el parentId
    if (dto.parentId !== undefined && dto.parentId !== entity.parentId) {
      if (dto.parentId) {
        const parent = await this.repo.findOne({ where: { id: dto.parentId } });
        if (parent) {
          entity.depth = parent.depth + 1;
          // Actualizar profundidad de todos los hijos recursivamente
          await this.updateChildrenDepth(entity.id, entity.depth);
        }
      } else {
        entity.depth = 0;
        // Si se quita el parent, los hijos vuelven a ser raíz
        await this.updateChildrenDepth(entity.id, 0);
      }
    }

    return this.repo.save(entity);
  }

  private async updateChildrenDepth(parentId: string, parentDepth: number) {
    const children = await this.repo.find({ where: { parentId } });
    for (const child of children) {
      child.depth = parentDepth + 1;
      await this.repo.save(child);
      await this.updateChildrenDepth(child.id, child.depth);
    }
  }

  async remove(id: string) {
    const entity = await this.findOne(id);

    // Eliminar icon de Supabase si existe
    if (entity.iconUrl) {
      await this.deleteIconFromSupabase(entity.iconUrl);
    }

    await this.repo.remove(entity);
    return { id };
  }

  private async deleteIconFromSupabase(iconPath: string) {
    try {
      const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'categories-icons';
      const sb = this.supabase.from(bucket);
      const { error } = await sb.remove([iconPath]);
      if (error) {
        console.warn(`Failed to delete icon from Supabase: ${iconPath}`, error);
      }
    } catch (err) {
      console.warn(`Error deleting icon from Supabase: ${iconPath}`, err);
    }
  }

  async uploadIcon(categoryId: string, file: any) {
    const entity = await this.findOne(categoryId);
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'categories-icons';

    // Eliminar icono anterior si existe
    if (entity.iconUrl) {
      await this.deleteIconFromSupabase(entity.iconUrl);
    }

    // Subir nuevo icono
    const path = `categories/${categoryId}/${Date.now()}_${file.originalname}`;
    const sb = this.supabase.from(bucket);
    const { error } = await sb.upload(path, file.buffer, {
      contentType: file.mimetype,
    });

    if (error) throw new Error(`Failed to upload icon: ${error.message}`);

    // Actualizar iconUrl en la base de datos
    entity.iconUrl = path;
    return this.repo.save(entity);
  }

  async getTree() {
    // Obtener todas las categorías ordenadas por depth y nombre
    const allCategories = await this.repo.find({
      order: { depth: 'ASC', name: 'ASC' },
    });

    // Construir árbol anidado
    const map = new Map();
    const roots: any[] = [];

    // Primer paso: crear mapa de categorías
    allCategories.forEach((cat) => {
      map.set(cat.id, {
        ...cat,
        children: [],
      });
    });

    // Segundo paso: construir jerarquía
    allCategories.forEach((cat) => {
      const node = map.get(cat.id);
      if (cat.parentId) {
        const parent = map.get(cat.parentId);
        if (parent) {
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return { items: roots, total: allCategories.length };
  }
}
