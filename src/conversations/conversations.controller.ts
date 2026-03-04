import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
  Query,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase.guard';
import { ConversationsService } from './conversations.service';
import {
  AddParticipantDto,
  CreateConversationDto,
  CreateMessageDto,
  EnsureDmDto,
} from './dto/create-conversation.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Controller()
@UseGuards(SupabaseAuthGuard)
export class ConversationsController {
  constructor(
    private readonly service: ConversationsService,
    private readonly supabase: SupabaseService,
  ) {}

  @Post('conversations')
  createGroup(@Body() dto: CreateConversationDto, @Req() req: any) {
    const userId = req.user?.sub as string;
    return this.service.createGroup(dto, userId);
  }

  @Post('conversations/dm')
  ensureDm(@Body() dto: EnsureDmDto, @Req() req: any) {
    const userId = req.user?.sub as string;
    return this.service.ensureDm(userId, dto.otherUserId, dto.listingId);
  }

  @Get('conversations/:conversationId')
  getConversation(
    @Param('conversationId', new ParseUUIDPipe()) conversationId: string,
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.getConversation(conversationId, userId);
  }

  @Post('conversations/:conversationId/participants')
  addParticipant(
    @Param('conversationId', new ParseUUIDPipe()) conversationId: string,
    @Body() dto: AddParticipantDto,
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.addParticipant(conversationId, dto, userId);
  }

  @Delete('conversations/:conversationId/participants/:userId')
  removeParticipant(
    @Param('conversationId', new ParseUUIDPipe()) conversationId: string,
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Req() req: any,
  ) {
    const actorId = req.user?.sub as string;
    return this.service.removeParticipant(conversationId, userId, actorId);
  }

  @Get('users/:userId/conversations')
  listForUser(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    if (authUserId !== userId)
      throw new Error('Solo puedes ver tus propias conversaciones');
    return this.service.listForUser(
      userId,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Post('conversations/:conversationId/messages')
  createMessage(
    @Param('conversationId', new ParseUUIDPipe()) conversationId: string,
    @Body() dto: CreateMessageDto,
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.createMessage(conversationId, userId, dto);
  }

  @Get('conversations/:conversationId/messages')
  listMessages(
    @Param('conversationId', new ParseUUIDPipe()) conversationId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
    @Req() req: any,
  ) {
    const userId = req.user?.sub as string;
    return this.service.listMessages(
      conversationId,
      userId,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @Get('messages/:id')
  getMessage(@Param('id', new ParseUUIDPipe()) id: string, @Req() req: any) {
    const userId = req.user?.sub as string;
    return this.service.getMessage(id, userId);
  }

  @Post('uploads/messages/attachments')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(@UploadedFile() file: any, @Req() req: any) {
    if (!file) throw new BadRequestException('file is required');
    const bucket =
      process.env.SUPABASE_MESSAGE_ATTACHMENTS_BUCKET || 'message-attachments';
    const userId = req.user?.sub as string;
    const path = `attachments/${userId}/${Date.now()}_${file.originalname}`;
    const sb = this.supabase.from(bucket);
    const { error } = await sb.upload(path, file.buffer, {
      contentType: file.mimetype,
      cacheControl: '0',
      upsert: false,
    });
    if (error) throw new BadRequestException(error.message);
    return [
      {
        url: path,
        name: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        storagePath: path,
      },
    ];
  }
}
