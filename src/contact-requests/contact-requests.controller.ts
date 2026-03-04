import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Query,
  Patch,
  Delete,
} from '@nestjs/common';
import { ContactRequestsService } from './contact-requests.service';
import { CreateContactRequestDto } from './dto/create-contact-request.dto';
import { UpdateContactRequestDto } from './dto/update-contact-request.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller()
export class ContactRequestsController {
  constructor(private readonly service: ContactRequestsService) {}

  @Post('contact-requests')
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateContactRequestDto, @Req() req: any) {
    const authUserId: string | undefined = req.user?.sub;
    return this.service.create(dto, authUserId);
  }

  @Get('listings/:listingId/contact-requests')
  @UseGuards(SupabaseAuthGuard)
  listForListing(
    @Param('listingId') listingId: string,
    @Query('status') status: string | undefined,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.listForListing(
      listingId,
      userId,
      status,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get('users/:userId/contact-requests')
  @UseGuards(SupabaseAuthGuard)
  listForUser(
    @Param('userId') userId: string,
    @Query('direction') direction: 'sent' | 'received' = 'sent',
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    if (authUserId !== userId) {
      // En una mejora futura, permitir admin; por ahora, restringido al propio usuario
      throw new Error('Solo puedes ver tus propias solicitudes');
    }
    return this.service.listForUser(
      userId,
      direction,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Patch('contact-requests/:id')
  @UseGuards(SupabaseAuthGuard)
  updateStatus(
    @Param('id') id: string,
    @Body() body: UpdateContactRequestDto,
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.updateStatus(id, body.status, userId);
  }

  @Delete('contact-requests/:id')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('id') id: string, @Req() req: any) {
    const userId = req.user?.sub as string;
    return this.service.remove(id, userId);
  }
}
