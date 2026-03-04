import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { RoleLimitsService } from './role-limits.service';
import { UsersService } from '../users/users.service';
import { CreateRoleLimitDto } from './dto/create-role-limit.dto';
import { UpdateRoleLimitDto } from './dto/update-role-limit.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('role-limits')
export class RoleLimitsController {
  constructor(
    private readonly service: RoleLimitsService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * GET /role-limits/user/status
   * Obtiene el estado actual del usuario autenticado con contadores:
   * - pending contact requests
   * - established contacts
   * - listings creados
   * - límites asignados por rol
   */
  @Get('user/status')
  @UseGuards(SupabaseAuthGuard)
  getUserStatus(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.getUserStatus(authUserId);
  }

  /**
   * GET /role-limits/user/plan
   * Obtiene el plan del usuario autenticado con sus límites de media
   * Devuelve: plan details + media upload limits + features
   */
  @Get('user/plan')
  @UseGuards(SupabaseAuthGuard)
  async getUserPlan(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    const user = await this.usersService.findOne(authUserId);
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }
    return this.service.getUserPlanWithMediaLimits(user.role);
  }

  /**
   * GET /role-limits/user/plan-info
   * Obtiene solo la información del plan del usuario para mostrar en la publicación
   * Devuelve: solo plan details (rol, nombre, colores, ícono, precio)
   */
  @Get('user/plan-info')
  @UseGuards(SupabaseAuthGuard)
  async getUserPlanInfo(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    const user = await this.usersService.findOne(authUserId);
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }
    return this.service.getPlanInfoForListing(user.role);
  }

  /**
   * GET /role-limits/:role
   * Obtiene los límites completos de un rol específico
   */
  @Get(':role')
  findByRole(@Param('role') role: string) {
    return this.service.findByRole(role);
  }

  /**
   * GET /role-limits/:role/can-create-listing?currentCount=5
   * Valida si el usuario puede crear otra publicación
   * Query param: currentCount (número de publicaciones actuales del usuario)
   */
  @Get(':role/can-create-listing')
  canCreateListing(
    @Param('role') role: string,
    @Query('currentCount', ParseIntPipe) currentCount: number,
  ) {
    return this.service.canCreateListing(role, currentCount);
  }

  /**
   * GET /role-limits/:role/can-send-contact-request?currentCount=12
   * Valida si el usuario puede enviar otra solicitud de contacto
   */
  @Get(':role/can-send-contact-request')
  canSendContactRequest(
    @Param('role') role: string,
    @Query('currentCount', ParseIntPipe) currentCount: number,
  ) {
    return this.service.canSendContactRequest(role, currentCount);
  }

  /**
   * GET /role-limits/:role/can-upload-media?currentCount=8
   * Valida si el usuario puede subir más archivos a una publicación
   */
  @Get(':role/can-upload-media')
  canUploadMedia(
    @Param('role') role: string,
    @Query('currentCount', ParseIntPipe) currentCount: number,
  ) {
    return this.service.canUploadMedia(role, currentCount);
  }

  /**
   * GET /role-limits/:role/permissions
   * Devuelve los permisos especiales del rol (can_verify_listings, whatsapp_listening, can_access_admin)
   */
  @Get(':role/permissions')
  checkPermissions(@Param('role') role: string) {
    return this.service.checkPermissions(role);
  }

  /**
   * Endpoints CRUD (para administración)
   */
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateRoleLimitDto, @Req() req: any) {
    return this.service.create(dto);
  }

  @Patch(':role')
  @UseGuards(SupabaseAuthGuard)
  update(
    @Param('role') role: string,
    @Body() dto: UpdateRoleLimitDto,
    @Req() req: any,
  ) {
    return this.service.update(role, dto);
  }

  @Delete(':role')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('role') role: string, @Req() req: any) {
    return this.service.remove(role);
  }

  /**
   * ENDPOINTS DE ADMINISTRACIÓN DE USUARIOS Y ROLES
   */

  /**
   * GET /role-limits/admin/users/:userId/role-limit
   * Obtener el roleLimit asignado a un usuario
   * NOTA: Debe estar ANTES de GET admin/users para evitar conflicto de rutas
   */
  @Get('admin/users/:userId/role-limit')
  @UseGuards(SupabaseAuthGuard)
  getUserRoleLimit(@Param('userId') userId: string, @Req() req: any) {
    return this.usersService.getUserRoleLimit(userId);
  }

  /**
   * PUT /role-limits/admin/users/:userId/role-limit
   * Asignar un nuevo role a un usuario (admin only)
   * Body: { role: "compania" }
   */
  @Patch('admin/users/:userId/role-limit')
  @UseGuards(SupabaseAuthGuard)
  setUserRoleLimit(
    @Param('userId') userId: string,
    @Body() body: { role: string },
    @Req() req: any,
  ) {
    if (!userId || userId === 'undefined') {
      throw new BadRequestException('userId es requerido');
    }
    if (!body?.role) {
      throw new BadRequestException('role es requerido');
    }
    const authUserId = req.user?.sub as string;
    return this.usersService.setUserRoleLimit(authUserId, userId, body.role);
  }

  /**
   * GET /role-limits/admin/users?page=1&limit=20
   * Listar todos los usuarios con su roleLimit asignado (admin only)
   * NOTA: Debe estar DESPUÉS de las rutas con :userId para evitar conflicto
   */
  @Get('admin/users')
  @UseGuards(SupabaseAuthGuard)
  listUsersWithLimits(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Req() req: any,
  ) {
    const parsedPage = Math.max(1, parseInt(String(page), 10) || 1);
    const parsedLimit = Math.min(
      100,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );
    return this.usersService.findAllWithLimits(parsedPage, parsedLimit);
  }

  /**
   * GET /role-limits/admin/roles
   * Listar todos los roles disponibles con sus límites
   */
  @Get('admin/roles')
  @UseGuards(SupabaseAuthGuard)
  getAllRolesWithLimits(@Req() req: any) {
    return this.service.findAll();
  }

  /**
   * POST /role-limits/admin/roles
   * Crear un nuevo rol con límites (admin only)
   * Body: { role: "trial", maxListings: 2, maxContactRequests: 5, ... }
   */
  @Post('admin/roles')
  @UseGuards(SupabaseAuthGuard)
  createNewRole(@Body() dto: CreateRoleLimitDto, @Req() req: any) {
    return this.service.create(dto);
  }

  /**
   * PATCH /role-limits/admin/roles/:role
   * Actualizar límites de un rol existente (admin only)
   */
  @Patch('admin/roles/:role')
  @UseGuards(SupabaseAuthGuard)
  updateRoleLimits(
    @Param('role') role: string,
    @Body() dto: UpdateRoleLimitDto,
    @Req() req: any,
  ) {
    return this.service.update(role, dto);
  }

  /**
   * DELETE /role-limits/admin/roles/:role
   * Eliminar un rol de límites (admin only, no eliminar roles en uso)
   */
  @Delete('admin/roles/:role')
  @UseGuards(SupabaseAuthGuard)
  deleteRole(@Param('role') role: string, @Req() req: any) {
    return this.service.remove(role);
  }
}
