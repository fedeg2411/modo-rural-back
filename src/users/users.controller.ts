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
  ForbiddenException,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
    @Query('email') email?: string,
  ) {
    const p = Math.max(1, parseInt(String(page), 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 20));
    return this.service.findWithFilters({ page: p, limit: l, search, email });
  }

  /**
   * GET /users/admin/check
   * Verifica si el usuario autenticado es administrador
   * Devuelve: { isAdmin: boolean }
   */
  @Get('admin/check')
  @UseGuards(SupabaseAuthGuard)
  checkAdminStatus(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.checkAdminStatus(authUserId);
  }

  // Lightweight search endpoint for autocomplete / suggestions
  @Get('search')
  search(@Query('q') q: string, @Query('limit') limit = '10') {
    const l = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 10));
    return this.service.searchSuggestions(q || '', l);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // Obtener publicaciones del usuario para mostrar en su perfil (público)
  @Get(':id/listings')
  @UseGuards(SupabaseAuthGuard)
  findListings(
    @Param('id') id: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('include_inactive') includeInactiveSnake = 'false',
    @Query('includeInactive') includeInactiveCamel = 'false',
    @Query('isActive') isActive = undefined,
    @Req() req?: any,
  ) {
    const p = Math.max(1, parseInt(String(page), 10) || 1);
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 10));
    const includeParam = (includeInactiveSnake ?? '').toString();
    const includeParam2 = (includeInactiveCamel ?? '').toString();
    const include =
      ['true', '1'].includes(includeParam) ||
      ['true', '1'].includes(includeParam2);
    const authUserId = req?.user?.sub as string | undefined;
    // If client explicitly asks ?isActive=true, force only active
    const onlyActive = (isActive ?? '').toString().toLowerCase() === 'true';
    if (onlyActive) {
      return this.service.getListingsForUser(id, p, l, false);
    }
    if (include) {
      // only owner can request include_inactive
      if (!authUserId || authUserId !== id) {
        throw new ForbiddenException(
          'Solo el propietario puede ver publicaciones inactivas',
        );
      }
      return this.service.getListingsForUser(id, p, l, true);
    }
    return this.service.getListingsForUser(id, p, l, false);
  }

  // Desactivar / Activar una publicación (solo el owner). Protected endpoint.
  @Patch(':id/listings/:listingId')
  @UseGuards(SupabaseAuthGuard)
  async setListingActive(
    @Param('id') id: string,
    @Param('listingId') listingId: string,
    @Query('active') active = 'false',
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    if (!authUserId) throw new Error('Unauthorized');
    // verify the id in URL matches the owner id (id param is owner auth_user_id)
    if (authUserId !== id)
      throw new Error('Solo el propietario puede modificar la publicación');
    const isActive = active === 'true' || active === '1';
    const listing = await this.service.setListingActiveState(
      authUserId,
      listingId,
      isActive,
    );
    return listing;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.service.update(id, dto);
  }

  // Cambiar solamente el rol de un usuario (solo admin)
  @Patch(':id/role')
  @UseGuards(SupabaseAuthGuard)
  async updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
    @Req() req: any,
  ) {
    const actorAuthUserId = req.user?.sub as string;
    return this.service.changeRole(actorAuthUserId, id, dto.role);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
