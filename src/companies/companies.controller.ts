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
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Put,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly service: CompaniesService) {}

  @Get()
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
  ) {
    const p = Math.max(1, parseInt(String(page), 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
    return this.service.findAll(p, l, search);
  }

  // Get the authenticated user's company (enforce 1 company per user at service level)
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  getMyCompany(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.getCompanyForUser(authUserId);
  }

  // Get all companies of the authenticated user (array). Useful for clients; currently expect 0..1
  @Get('my')
  @UseGuards(SupabaseAuthGuard)
  listMyCompanies(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.listCompaniesForUser(authUserId);
  }

  // List companies for a user (by auth_user_id)
  @Get('users/:userId/companies')
  listCompaniesForUser(@Param('userId') userId: string) {
    return this.service.listCompaniesForUser(userId);
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateCompanyDto, @Req() req: any) {
    // If you want to attach the creating user's id to the company in future,
    // the controller receives the authenticated user in req.user.sub (Supabase JWT subject).
    return this.service.create(dto);
  }

  // Upsert the authenticated user's company. If user has none, create and link; if exists, update.
  @Put('me')
  @UseGuards(SupabaseAuthGuard)
  upsertMyCompany(@Body() dto: CreateCompanyDto, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.upsertMyCompany(authUserId, dto);
  }

  // Place param id routes after static routes to avoid collisions with 'me'/'my'
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.getCompanyDetails(id);
  }

  // List users that belong to a company
  @Get(':id/users')
  listUsers(@Param('id') id: string) {
    return this.service.listUsers(id);
  }

  /**
   * GET /companies/:id/listings
   * Listados enriquecidos para la vista showcase (categorías, primera imagen, precio)
   */
  @Get(':id/listings')
  getCompanyListings(@Param('id') id: string) {
    return this.service.getListingsForCompany(id);
  }

  /**
   * GET /companies/:id/listings/category/:categoryId
   * Listados enriquecidos filtrados por una categoría específica.
   */
  @Get(':id/listings/category/:categoryId')
  getCompanyListingsBySpecificCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.service.getListingsForCompanyByCategory(id, categoryId);
  }

  /**
   * GET /companies/:id/listings-by-category
   * Conteo de publicaciones por categoría para sidebar.
   */
  @Get(':id/listings-by-category')
  getCompanyListingsByCategory(@Param('id') id: string) {
    return this.service.getListingCategoryCounts(id);
  }

  // Add a user to the company (company owner/admin or same user must call)
  @Post(':id/users')
  @UseGuards(SupabaseAuthGuard)
  addUser(
    @Param('id') id: string,
    @Body() body: { userId: string },
    @Req() req: any,
  ) {
    return this.service.addUser(id, body.userId);
  }

  // Upload or replace company logo; expects multipart/form-data with field 'file'
  @Post(':id/logo')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadLogo(@Param('id') id: string, @UploadedFile() file: any) {
    if (!file) throw new BadRequestException('file is required');
    return this.service.uploadLogo(id, file);
  }

  /**
   * PUT /companies/:id/banner
   * Sube y actualiza el banner_url de una compañía en Supabase Storage
   * (modo-banners/companies-banners/{companyId}/banner.png)
   */
  @Put(':id/banner')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadBanner(
    @Param('id') id: string,
    @UploadedFile() file: any,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException('file is required');
    return this.service.uploadBanner(id, file);
  }

  /**
   * GET /companies/:companyId/verify
   * Verifica si el usuario autenticado pertenece a una compa\u00f1\u00eda
   * Devuelve: { isMember: boolean }
   */
  @Get(':companyId/verify')
  @UseGuards(SupabaseAuthGuard)
  verifyCompanyMembership(
    @Param('companyId') companyId: string,
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.verifyCompanyMembership(companyId, authUserId);
  }

  /**
   * PATCH /companies/me
   * Permite que un usuario autenticado que pertenece a una empresa actualice su informaci\u00f3n
   */
  @Patch('me')
  @UseGuards(SupabaseAuthGuard)
  updateMyCompany(@Body() dto: UpdateCompanyDto, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.updateCompanyForUser(authUserId, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCompanyDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id/users/:userId')
  @UseGuards(SupabaseAuthGuard)
  removeUser(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Req() req: any,
  ) {
    return this.service.removeUser(id, userId);
  }

  @Delete(':id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string, @Req() req: any) {
    return this.service.remove(id);
  }
}
