import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { AdSlotsService } from './ad-slots.service';
import { CreateAdSlotDto } from './dto/create-ad-slot.dto';
import { UpdateAdSlotDto } from './dto/update-ad-slot.dto';

@Controller('ad-slots')
export class AdSlotsController {
  constructor(private readonly service: AdSlotsService) {}

  @Get()
  async list() {
    return this.service.findAll();
  }

  @Post('admin')
  async create(@Body() dto: CreateAdSlotDto) {
    return this.service.create(dto);
  }

  @Patch('admin/:key')
  async update(@Param('key') key: string, @Body() dto: UpdateAdSlotDto) {
    return this.service.update(key, dto);
  }

  @Delete('admin/:key')
  async delete(@Param('key') key: string) {
    return this.service.delete(key);
  }
}
