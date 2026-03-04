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
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('banners')
export class BannersController {
  constructor(private readonly service: BannersService) {}

  // Create banner (admin only)
  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateBannerDto, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.create(dto, authUserId);
  }

  // List banners (public), supports paging and size filter
  @Get()
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('size') size?: 'ancho' | 'corto' | 'mobile',
  ) {
    const p = Math.max(1, parseInt(String(page), 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
    const s =
      size === 'ancho' || size === 'corto' || size === 'mobile'
        ? size
        : undefined;
    return this.service.findAll({ page: p, limit: l, size: s });
  }

  // Get one (public)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // Update (admin only)
  @Patch(':id')
  @UseGuards(SupabaseAuthGuard)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBannerDto,
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.update(id, dto, authUserId);
  }

  // Delete (admin only)
  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.remove(id, authUserId);
  }
}
