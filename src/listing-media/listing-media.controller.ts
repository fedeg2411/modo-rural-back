import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ListingMediaService } from './listing-media.service';
import { CreateListingMediaDto } from './dto/create-listing-media.dto';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('listing-media')
export class ListingMediaController {
  constructor(
    private readonly service: ListingMediaService,
    private readonly supabase: SupabaseService,
  ) {}

  @Post()
  create(@Body() dto: CreateListingMediaDto) {
    return this.service.create(dto);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: any,
    @Body() body: { listingId: string; kind?: 'image' | 'video' },
  ) {
    if (!file) throw new BadRequestException('file is required');
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'listings-media';
    const listingId = body.listingId;
    if (!listingId) throw new BadRequestException('listingId is required');

    const path = `listings/${listingId}/${Date.now()}_${file.originalname}`;
    const sb = this.supabase.from(bucket);
    const { error } = await sb.upload(path, file.buffer, {
      contentType: file.mimetype,
    });
    if (error) throw new BadRequestException(error.message);

    // create DB row
    const dto: CreateListingMediaDto = {
      listingId,
      url: path,
      kind: (body.kind as any) || 'image',
      sortOrder: 0,
    };
    return this.service.create(dto);
  }

  @Get('listing/:listingId')
  findByListing(@Param('listingId') listingId: string) {
    return this.service.findByListing(listingId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
