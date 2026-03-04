import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from './storage.service';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import type { Multer } from 'multer';

@Controller('profile-image')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  /**
   * POST /profile-image/upload
   * Sube la imagen de perfil del usuario autenticado
   * Elimina automáticamente la imagen anterior
   */
  @Post('upload')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadProfileImage(@UploadedFile() file: Multer.File, @Req() req: any) {
    const userId = req.user?.sub as string;

    if (!file) {
      throw new BadRequestException('No file provided');
    }

    return this.storageService.uploadProfileImage(userId, file);
  }

  /**
   * GET /profile-image/:userId
   * Obtiene la URL de la imagen de perfil de un usuario específico
   * Puede ser usado para mostrar la imagen en diferentes lugares
   */
  @Get(':userId')
  async getProfileImageUrl(@Param('userId') userId: string) {
    return this.storageService.getProfileImageUrl(userId);
  }
}
