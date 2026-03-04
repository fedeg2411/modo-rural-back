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
import { ListingViewsService } from './listing-views.service';
import { CreateListingViewDto } from './dto/create-listing-view.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('listing-views')
export class ListingViewsController {
  constructor(private readonly service: ListingViewsService) {}

  /**
   * POST /listing-views
   * Registrar una nueva vista (autenticado)
   */
  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateListingViewDto, @Req() req: any) {
    // Si no se provee userId, tomar del token autenticado
    if (!dto.userId && req?.user?.sub) {
      dto.userId = req.user.sub;
    }
    return this.service.create(dto);
  }

  /**
   * GET /listing-views/listing/:listingId
   * Obtener todas las vistas de una publicación
   */
  @Get('listing/:listingId')
  findByListing(
    @Param('listingId') listingId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : 100;
    return this.service.findAllByListing(listingId, parsedLimit);
  }

  /**
   * GET /listing-views/listing/:listingId/recent
   * Obtener vistas recientes de una publicación (últimas X horas)
   */
  @Get('listing/:listingId/recent')
  findRecentByListing(
    @Param('listingId') listingId: string,
    @Query('hours') hours = '48',
  ) {
    const hoursAgo = Math.max(1, parseInt(hours, 10));
    return this.service.findRecentByListing(listingId, hoursAgo);
  }

  /**
   * GET /listing-views/listing/:listingId/count
   * Contar vistas totales de una publicación
   */
  @Get('listing/:listingId/count')
  async countByListing(@Param('listingId') listingId: string) {
    const count = await this.service.countByListing(listingId);
    return { listingId, count };
  }

  /**
   * GET /listing-views/listing/:listingId/count/recent
   * Contar vistas recientes de una publicación (últimas X horas)
   */
  @Get('listing/:listingId/count/recent')
  async countRecentByListing(
    @Param('listingId') listingId: string,
    @Query('hours') hours = '48',
  ) {
    const hoursAgo = Math.max(1, parseInt(hours, 10));
    const count = await this.service.countRecentByListing(listingId, hoursAgo);
    return { listingId, hoursAgo, count };
  }

  /**
   * GET /listing-views/user/:userId
   * Obtener todas las vistas de un usuario
   */
  @Get('user/:userId')
  findByUser(@Param('userId') userId: string, @Query('limit') limit?: string) {
    const parsedLimit = limit ? parseInt(limit, 10) : 100;
    return this.service.findAllByUser(userId, parsedLimit);
  }

  /**
   * GET /listing-views/user/:userId/latest
   * Obtener las últimas 10 publicaciones vistas por un usuario
   */
  @Get('user/:userId/latest')
  getLatestViewsByUser(@Param('userId') userId: string) {
    return this.service.findLatestByUser(userId, 10);
  }

  /**
   * GET /listing-views/:id
   * Obtener una vista por id
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  /**
   * DELETE /listing-views/:id
   * Eliminar una vista por id (autenticado)
   */
  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  /**
   * DELETE /listing-views/listing/:listingId
   * Eliminar todas las vistas de una publicación (admin)
   */
  @Delete('listing/:listingId')
  @UseGuards(SupabaseAuthGuard)
  removeAllByListing(@Param('listingId') listingId: string) {
    return this.service.removeAllByListing(listingId);
  }

  /**
   * DELETE /listing-views/user/:userId
   * Eliminar todas las vistas de un usuario (autenticado)
   */
  @Delete('user/:userId')
  @UseGuards(SupabaseAuthGuard)
  removeAllByUser(@Param('userId') userId: string, @Req() req: any) {
    // Opcional: validar que el token userId coincida con el path userId
    if (req?.user?.sub && req.user.sub !== userId) {
      // Podrías lanzar ForbiddenException aquí
    }
    return this.service.removeAllByUser(userId);
  }
}
