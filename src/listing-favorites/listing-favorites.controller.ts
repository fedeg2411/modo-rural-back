import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ListingFavoritesService } from './listing-favorites.service';
import { CreateListingFavoriteDto } from './dto/create-listing-favorite.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('listing-favorites')
export class ListingFavoritesController {
  constructor(private readonly service: ListingFavoritesService) {}

  /**
   * POST /listing-favorites
   * Crear un nuevo favorito (autenticado)
   */
  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateListingFavoriteDto, @Req() req: any) {
    // Si no se provee userId, tomar del token autenticado
    if (!dto.userId && req?.user?.sub) {
      dto.userId = req.user.sub;
    }
    return this.service.create(dto);
  }

  /**
   * GET /listing-favorites/user/:userId
   * Obtener todos los favoritos de un usuario
   */
  @Get('user/:userId')
  findByUser(
    @Param('userId') userId: string,
    @Query('includeListings') includeListings?: string,
  ) {
    const include = includeListings !== 'false';
    return this.service.findAllByUser(userId, include);
  }

  /**
   * GET /listing-favorites/listing/:listingId
   * Obtener todos los usuarios que marcaron esta publicación como favorita
   */
  @Get('listing/:listingId')
  findByListing(@Param('listingId') listingId: string) {
    return this.service.findAllByListing(listingId);
  }

  /**
   * GET /listing-favorites/check
   * Verificar si un usuario ya marcó una publicación como favorita
   */
  @Get('check')
  async checkExists(
    @Query('userId') userId: string,
    @Query('listingId') listingId: string,
  ) {
    const exists = await this.service.exists(userId, listingId);
    return { exists };
  }

  /**
   * GET /listing-favorites/:id
   * Obtener un favorito por id
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  /**
   * DELETE /listing-favorites/:id
   * Eliminar un favorito por id (autenticado)
   */
  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  /**
   * DELETE /listing-favorites/user/:userId/listing/:listingId
   * Eliminar un favorito por userId + listingId (autenticado)
   */
  @Delete('user/:userId/listing/:listingId')
  @UseGuards(SupabaseAuthGuard)
  removeByUserAndListing(
    @Param('userId') userId: string,
    @Param('listingId') listingId: string,
    @Req() req: any,
  ) {
    // Opcional: validar que el token userId coincida con el path userId
    if (req?.user?.sub && req.user.sub !== userId) {
      // Podrías lanzar ForbiddenException aquí si quieres ser estricto
    }
    return this.service.removeByUserAndListing(userId, listingId);
  }

  /**
   * GET /listing-favorites/user/:userId/latest
   * Obtener los últimos 10 favoritos de un usuario
   */
  @Get('user/:userId/latest')
  getLatestFavoritesByUser(@Param('userId') userId: string) {
    return this.service.findLatestByUser(userId, 10);
  }
}
