import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { RoleChangeRequestsService } from './role-change-requests.service';
import { CreateRoleChangeRequestDto } from './dto/create-role-change-request.dto';
import { UpdateRoleChangeRequestRoleDto } from './dto/update-role-change-request-role.dto';
import { SetRoleChangeRequestExpirationDto } from './dto/set-role-change-request-expiration.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('role-change-requests')
export class RoleChangeRequestsController {
  constructor(private readonly service: RoleChangeRequestsService) {}

  // Usuario solicita cambio de rol
  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Req() req: any, @Body() dto: CreateRoleChangeRequestDto) {
    const authUserId = req.user?.sub as string;
    return this.service.create(authUserId, dto);
  }

  // Usuario consulta su solicitud actual
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  findMine(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.findMine(authUserId);
  }

  // Admin: listado de solicitudes
  @Get()
  @UseGuards(SupabaseAuthGuard)
  findAll(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    const authUserId = req.user?.sub as string;
    const parsedPage = Math.max(1, parseInt(String(page), 10) || 1);
    const parsedLimit = Math.min(
      100,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );
    return this.service.findAll(authUserId, {
      status,
      page: parsedPage,
      limit: parsedLimit,
    });
  }

  // Admin: detalle
  @Get(':id')
  @UseGuards(SupabaseAuthGuard)
  findOne(@Req() req: any, @Param('id') id: string) {
    const authUserId = req.user?.sub as string;
    return this.service.findOne(authUserId, id);
  }

  // Admin: aprobar
  @Patch(':id/approve')
  @UseGuards(SupabaseAuthGuard)
  approve(@Req() req: any, @Param('id') id: string) {
    const authUserId = req.user?.sub as string;
    return this.service.approve(authUserId, id);
  }

  // Admin: rechazar
  @Patch(':id/reject')
  @UseGuards(SupabaseAuthGuard)
  reject(@Req() req: any, @Param('id') id: string) {
    const authUserId = req.user?.sub as string;
    return this.service.reject(authUserId, id);
  }

  // Admin: cancelar solicitud y volver a rol usuario
  @Patch(':id/cancel')
  @UseGuards(SupabaseAuthGuard)
  cancel(@Req() req: any, @Param('id') id: string) {
    const authUserId = req.user?.sub as string;
    return this.service.cancelAndRevert(authUserId, id);
  }

  // Admin: cambiar rol solicitado (solo si está pendiente)
  @Patch(':id/change-role')
  @UseGuards(SupabaseAuthGuard)
  changeRequestedRole(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateRoleChangeRequestRoleDto,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.changeRequestedRole(authUserId, id, dto.role);
  }

  // Admin: agregar fecha de expiración para auto-cancelación
  @Patch(':id/expiration')
  @UseGuards(SupabaseAuthGuard)
  setExpiration(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: SetRoleChangeRequestExpirationDto,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.setExpiration(authUserId, id, dto.expiresAt);
  }

  // Admin: contar solicitudes pendientes (para badges/notificaciones)
  @Get('count/pending')
  @UseGuards(SupabaseAuthGuard)
  countPending(@Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.countPending(authUserId);
  }
}
