import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ListingsService } from './listings.service';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { SearchListingsDto } from './dto/search-listings.dto';
import { PaginatedListingResponseDto } from './dto/paginated-listing-response.dto';
import { MetricResponseDto } from './dto/metric-response.dto';

@Controller('listings')
export class ListingsController {
  constructor(private readonly service: ListingsService) {}

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateListingDto, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    // if frontend didn't set userId, ensure it's set to authenticated user
    if (!dto.userId) dto.userId = authUserId;
    return this.service.create(dto, authUserId);
  }

  @Get()
  async findAll(
    @Query('companyId') companyId?: string,
    @Query('categoryId') categoryId?: string,
    @Query('condition') condition?: string,
    @Query('isActive') isActive?: string,
    @Query('isApproved') isApproved?: string,
    @Query('q') q?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ): Promise<PaginatedListingResponseDto> {
    const parsedPage = Math.max(1, parseInt(String(page), 10) || 1);
    const parsedLimit = Math.min(
      100,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );
    const parsedIsActive =
      isActive === 'true' ? true : isActive === 'false' ? false : undefined;
    const parsedIsApproved =
      isApproved === undefined
        ? true
        : isApproved === 'true'
          ? true
          : isApproved === 'false'
            ? false
            : undefined;
    const parsedMinPrice = minPrice ? parseFloat(minPrice) : undefined;
    const parsedMaxPrice = maxPrice ? parseFloat(maxPrice) : undefined;

    return this.service.paginate({
      companyId,
      categoryId,
      condition,
      isActive: parsedIsActive,
      isApproved: parsedIsApproved,
      q,
      minPrice: parsedMinPrice,
      maxPrice: parsedMaxPrice,
      sortBy,
      order: order as 'ASC' | 'DESC',
      page: parsedPage,
      limit: parsedLimit,
    });
  }

  /**
   * GET /listings/top-viewed/last-48h
   * Obtener las 8 publicaciones más vistas en las últimas 48 horas
   */
  @Get('top-viewed/last-48h')
  async topViewedLast48h(@Query('limit') limit = '8'): Promise<any[]> {
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10)));
    return this.service.findTopViewedLast48Hours(parsedLimit);
  }

  /**
   * GET /listings/latest
   * Obtener las últimas 8 publicaciones más nuevas
   */
  @Get('latest')
  async latest(@Query('limit') limit = '8'): Promise<any[]> {
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10)));
    return this.service.findLatest(parsedLimit);
  }

  /**
   * GET /listings/latest-by-category/:categoryId
   * Obtener las últimas 8 publicaciones de una categoría
   */
  @Get('latest-by-category/:categoryId')
  async latestByCategory(
    @Param('categoryId') categoryId: string,
    @Query('limit') limit = '8',
  ): Promise<any[]> {
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10)));
    return this.service.findLatestByCategory(categoryId, parsedLimit);
  }

  @Get(':id/media')
  getMedia(@Param('id') id: string) {
    return this.service.getMedia(id);
  }

  @Get(':id/price')
  getPrice(@Param('id') id: string) {
    return this.service.getPrice(id);
  }

  @Get(':id/financing')
  getFinancing(@Param('id') id: string) {
    return this.service.getFinancing(id);
  }

  @Get(':id/categories')
  getCategories(@Param('id') id: string) {
    return this.service.getCategories(id);
  }

  @Post(':id/clicks')
  async recordClicks(@Param('id') id: string): Promise<MetricResponseDto> {
    return this.service.addClick(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  /**
   * GET /listings/:id/whatsapp
   * Obtener el número de WhatsApp de una publicación
   */
  @Get(':id/whatsapp')
  async getWhatsappNumber(@Param('id') id: string): Promise<any> {
    return this.service.getWhatsappNumber(id);
  }

  @Patch(':id')
  @UseGuards(SupabaseAuthGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateListingDto,
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.update(id, dto, authUserId);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.remove(id, authUserId);
  }

  // Toggle active state (owner only)
  @Patch(':id/active')
  @UseGuards(SupabaseAuthGuard)
  setActive(
    @Param('id') id: string,
    @Query('active') active = 'false',
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    const isActive = active === 'true' || active === '1';
    return this.service.setActive(id, authUserId, isActive);
  }

  // Approve/unapprove listing (admin only)
  @Patch(':id/approve')
  @UseGuards(SupabaseAuthGuard)
  setApproved(
    @Param('id') id: string,
    @Query('approved') approved = 'false',
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    const isApproved = approved === 'true' || approved === '1';
    return this.service.setApproved(id, authUserId, isApproved);
  }

  // Metrics: record a view (public)
  @Post(':id/view')
  async recordView(@Param('id') id: string): Promise<MetricResponseDto> {
    return this.service.addView(id);
  }

  // Metrics: record a click (public)
  @Post(':id/click')
  async recordClick(@Param('id') id: string): Promise<MetricResponseDto> {
    return this.service.addClick(id);
  }
}
