import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AppSettingsService } from './app-settings.service';
import { CreateAppSettingDto } from './dto/create-app-setting.dto';
import { UpdateAppSettingDto } from './dto/update-app-setting.dto';
import { SupabaseAuthGuard } from '../auth/supabase.guard';

@Controller('app-settings')
export class AppSettingsController {
  constructor(private readonly service: AppSettingsService) {}

  @Post()
  @UseGuards(SupabaseAuthGuard)
  create(@Body() dto: CreateAppSettingDto, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.create(dto, authUserId);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':key')
  findOne(@Param('key') key: string) {
    return this.service.findOne(key);
  }

  @Patch(':key')
  @UseGuards(SupabaseAuthGuard)
  update(
    @Param('key') key: string,
    @Body() dto: UpdateAppSettingDto,
    @Req() req: any,
  ) {
    const authUserId = req.user?.sub as string;
    return this.service.update(key, dto, authUserId);
  }

  @Delete(':key')
  @UseGuards(SupabaseAuthGuard)
  remove(@Param('key') key: string, @Req() req: any) {
    const authUserId = req.user?.sub as string;
    return this.service.remove(key, authUserId);
  }
}
