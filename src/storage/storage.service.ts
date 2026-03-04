import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import type { Multer } from 'multer';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  /**
   * Sube una imagen de perfil y elimina automáticamente la anterior
   */
  async uploadProfileImage(
    userId: string,
    file: Multer.File,
  ): Promise<{ url: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validar que sea una imagen (por tipo MIME)
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File must be an image');
    }

    try {
      // Obtener usuario para verificar que existe
      const user = await this.userRepo.findOne({
        where: { authUserId: userId },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      const bucket = 'profile-image';
      const fileName = `profile.jpg`;
      const filePath = `profile-images/${userId}/${fileName}`;

      // Eliminar imagen anterior si existe
      await this.deleteProfileImageIfExists(bucket, filePath);

      // Subir nueva imagen
      const { error } = await this.supabaseService
        .from(bucket)
        .upload(filePath, file.buffer, {
          cacheControl: '3600',
          upsert: true, // Overwrite if exists
        });

      if (error) {
        this.logger.error(
          `Error uploading profile image for user ${userId}:`,
          error,
        );
        throw new InternalServerErrorException('Failed to upload image');
      }

      // Obtener URL pública
      const { data: publicUrlData } = this.supabaseService
        .from(bucket)
        .getPublicUrl(filePath);

      const url = publicUrlData.publicUrl;

      this.logger.log(
        `Profile image uploaded successfully for user ${userId}: ${url}`,
      );

      return { url };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error('Error in uploadProfileImage:', error);
      throw new InternalServerErrorException(
        'Failed to process profile image upload',
      );
    }
  }

  /**
   * Obtiene la URL de la imagen de perfil de un usuario
   */
  async getProfileImageUrl(userId: string): Promise<{ url: string | null }> {
    try {
      // Verificar que el usuario existe
      const user = await this.userRepo.findOne({
        where: { authUserId: userId },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      const bucket = 'profile-image';
      const fileName = `profile.jpg`;
      const filePath = `profile-images/${userId}/${fileName}`;

      // Obtener URL pública (sin verificar si existe)
      const { data: publicUrlData } = this.supabaseService
        .from(bucket)
        .getPublicUrl(filePath);

      const url = publicUrlData.publicUrl;

      // Opcional: Verificar que el archivo existe
      const { data, error } = await this.supabaseService
        .from(bucket)
        .list(`profile-images/${userId}`, {
          limit: 1,
          search: 'profile.jpg',
        });

      if (error || !data || data.length === 0) {
        this.logger.log(`No profile image found for user ${userId}`);
        return { url: null };
      }

      this.logger.log(`Profile image URL retrieved for user ${userId}: ${url}`);
      return { url };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error('Error in getProfileImageUrl:', error);
      throw new InternalServerErrorException(
        'Failed to retrieve profile image URL',
      );
    }
  }

  /**
   * Elimina la imagen de perfil anterior si existe
   */
  private async deleteProfileImageIfExists(
    bucket: string,
    filePath: string,
  ): Promise<void> {
    try {
      const { data, error } = await this.supabaseService
        .from(bucket)
        .remove([filePath]);

      if (error) {
        // Log pero no fallar si la imagen no existe
        this.logger.warn(`Could not delete previous image: ${error.message}`);
      } else if (data && data.length > 0) {
        this.logger.log(`Previous profile image deleted: ${filePath}`);
      }
    } catch (error) {
      // Log pero no fallar si la imagen no existe
      this.logger.warn('Error deleting previous image:', error);
    }
  }
}
