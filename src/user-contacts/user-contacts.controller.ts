import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import { UserContactsService } from './user-contacts.service';
import { UpsertUserContactDto } from './dto/upsert-user-contact.dto';

@Controller('users/:ownerUserId/contacts')
@UseGuards(SupabaseAuthGuard)
export class UserContactsController {
  constructor(private readonly service: UserContactsService) {}

  @Get()
  list(
    @Param('ownerUserId') ownerUserId: string,
    @Query('include_blocked') includeBlocked = 'false',
    @Query('page') page = '1',
    @Query('limit') limit = '50',
    @Req() req: any,
  ) {
    this.service.ensureOwner(req.user?.sub, ownerUserId);
    return this.service.list(
      ownerUserId,
      includeBlocked === 'true',
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Post()
  create(
    @Param('ownerUserId') ownerUserId: string,
    @Body() dto: UpsertUserContactDto,
    @Req() req: any,
  ) {
    this.service.ensureOwner(req.user?.sub, ownerUserId);
    return this.service.upsert(ownerUserId, dto);
  }

  @Patch(':contactUserId')
  update(
    @Param('ownerUserId') ownerUserId: string,
    @Param('contactUserId') contactUserId: string,
    @Body() dto: UpsertUserContactDto,
    @Req() req: any,
  ) {
    this.service.ensureOwner(req.user?.sub, ownerUserId);
    return this.service.upsert(ownerUserId, { ...dto, contactUserId });
  }

  @Delete(':contactUserId')
  remove(
    @Param('ownerUserId') ownerUserId: string,
    @Param('contactUserId') contactUserId: string,
    @Req() req: any,
  ) {
    this.service.ensureOwner(req.user?.sub, ownerUserId);
    return this.service.remove(ownerUserId, contactUserId);
  }
}
