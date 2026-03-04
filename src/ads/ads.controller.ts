import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import { AdsService } from './ads.service';
import { CreateAdRequestDto } from './dto/create-ad-request.dto';
import { UpdateAdRequestDto } from './dto/update-ad-request.dto';
import { ReviewAdDto } from './dto/review-ad.dto';
import { CancelAdDto } from './dto/cancel-ad.dto';
import { CreateAdminAdDto } from './dto/create-admin-ad.dto';
import { UpdateAdminAdDto } from './dto/update-admin-ad.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('ads')
export class AdsController {
  constructor(private readonly service: AdsService) {}

  // Public endpoints
  @Get('render')
  async render(
    @Query('slotKey') slotKey: string,
    @Query('tabKey') tabKey: string,
    @Query('type') type: string,
  ) {
    return this.service.render(slotKey, tabKey, type);
  }

  // User endpoints (require auth)
  @Post('requests')
  @UseGuards(SupabaseAuthGuard)
  async createRequest(@Body() dto: CreateAdRequestDto, @Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.service.createRequest(dto, userId);
  }

  // Lookups for dropdowns (users, companies, listings)
  @Get('lookups/users')
  @UseGuards(SupabaseAuthGuard)
  async lookupUsers(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.searchUsersForDropdown({
      search,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('lookups/companies')
  @UseGuards(SupabaseAuthGuard)
  async lookupCompanies(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.searchCompaniesForDropdown({
      search,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('lookups/listings')
  @UseGuards(SupabaseAuthGuard)
  async lookupListings(
    @Query('search') search?: string,
    @Query('companyId') companyId?: string,
    @Query('userId') userId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.searchListingsForDropdown({
      search,
      companyId,
      userId,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get('requests/own')
  @UseGuards(SupabaseAuthGuard)
  async listOwnRequests(@Req() req: any) {
    const userId = req.user?.id || req.user?.sub;
    return this.service.listOwnRequests(userId);
  }

  @Patch('requests/:id')
  @UseGuards(SupabaseAuthGuard)
  async updateRequest(
    @Param('id') id: string,
    @Body() dto: UpdateAdRequestDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.service.updateRequest(id, dto, userId);
  }

  @Post('requests/:id/cancel')
  @UseGuards(SupabaseAuthGuard)
  async cancelRequest(
    @Param('id') id: string,
    @Body() dto: CancelAdDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.service.cancelRequest(id, dto, userId);
  }

  // Admin endpoints (must come BEFORE generic /:id route)
  @Get('admin/requests')
  @UseGuards(SupabaseAuthGuard)
  async listAdminRequests(
    @Query('status') status?: string,
    @Query('slotKey') slotKey?: string,
  ) {
    return this.service.listAdminRequests({ status, slotKey });
  }

  @Post('admin/requests/:id/review')
  @UseGuards(SupabaseAuthGuard)
  async reviewRequest(
    @Param('id') id: string,
    @Body() dto: ReviewAdDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id || req.user?.sub;
    return this.service.reviewRequest(id, dto, userId);
  }

  @Post('admin/requests/:id/pause')
  @UseGuards(SupabaseAuthGuard)
  async pauseAd(@Param('id') id: string) {
    return this.service.pauseAd(id);
  }

  @Post('admin/requests/:id/resume')
  @UseGuards(SupabaseAuthGuard)
  async resumeAd(@Param('id') id: string) {
    return this.service.resumeAd(id);
  }

  // Admin direct ad creation endpoints
  @Post('admin')
  @UseGuards(SupabaseAuthGuard)
  async createAdminAd(@Body() dto: CreateAdminAdDto, @Req() req: any) {
    const adminUserId = req.user?.id || req.user?.sub;
    return this.service.createAdminAd(dto, adminUserId);
  }

  @Get('admin')
  @UseGuards(SupabaseAuthGuard)
  async listAdminAds(
    @Query('status') status?: string,
    @Query('slotKey') slotKey?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listAdminAds({
      status,
      slotKey,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Delete('admin/:id')
  @UseGuards(SupabaseAuthGuard)
  async deleteAdminAd(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.deleteAdminAd(id);
  }

  @Patch('admin/:id')
  @UseGuards(SupabaseAuthGuard)
  async updateAdminAd(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminAdDto,
  ) {
    return this.service.updateAdminAd(id, dto);
  }

  // Legacy endpoints
  @Get()
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('slotKey') slotKey?: string,
    @Query('isActive') isActive?: string,
    @Query('companyId') companyId?: string,
    @Query('activeWindow') activeWindow?: 'now' | 'any',
  ) {
    return this.service.findAll({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      slotKey,
      isActive,
      companyId,
      activeWindow,
    });
  }

  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateAdRequestDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(SupabaseAuthGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdRequestDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }

  // Impression and click tracking (public endpoints)
  @Post(':id/impression')
  async recordImpression(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.recordImpression(id);
  }

  @Post(':id/click')
  async recordClick(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.recordClick(id);
  }

  // Upload image to Supabase Storage
  @Post('upload')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @UploadedFile() file: multer.File,
    @Query('adId') adId: string,
  ) {
    if (!adId) {
      throw new Error('adId is required');
    }
    return this.service.uploadAdImage(file, adId);
  }
}
