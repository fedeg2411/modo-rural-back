import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ListingsService } from '../listings/listings.service';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly service: CategoriesService,
    private readonly listingsService: ListingsService,
  ) {}

  // Crear categoría
  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.service.create(dto);
  }

  // Listado paginado, con filtros
  @Get()
  findAll(
    @Query('parentId') parentId?: string,
    @Query('q') q?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('all') all?: string,
  ) {
    const parsedPage = Math.max(1, parseInt(String(page), 10) || 1);
    const parsedLimit = Math.min(
      100,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );
    const allFlag = all === 'true' || all === '1';
    return this.service.findAll({
      parentId,
      q,
      page: parsedPage,
      limit: parsedLimit,
      all: allFlag,
    });
  }

  // Detalle
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // Publicaciones de una categoría (aprobadas y activas)
  @Get(':id/listings')
  async findListingsByCategory(
    @Param('id') id: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: string,
  ) {
    const parsedPage = Math.max(1, parseInt(String(page), 10) || 1);
    const parsedLimit = Math.min(
      100,
      Math.max(1, parseInt(String(limit), 10) || 20),
    );

    return this.listingsService.paginate({
      categoryId: id,
      isActive: true,
      isApproved: true,
      page: parsedPage,
      limit: parsedLimit,
      sortBy,
      order: order as 'ASC' | 'DESC',
    });
  }

  // Árbol completo para admin
  @Get('tree/all')
  getTree() {
    return this.service.getTree();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.service.update(id, dto);
  }

  // Subir icono de categoría
  @Post(':id/upload-icon')
  @UseInterceptors(FileInterceptor('file'))
  async uploadIcon(@Param('id') id: string, @UploadedFile() file: any) {
    if (!file) throw new BadRequestException('file is required');
    return this.service.uploadIcon(id, file);
  }

  // Eliminar
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
