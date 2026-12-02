import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { ProductMediaService } from './product-media.service';
import {
  CreateProductMediaDto,
  UpdateProductMediaDto,
  ProductMediaPaginationDto,
} from './dto';

import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from 'src/auth/auth.guard';
@UseGuards(AuthGuard)
@Controller('product-media')
export class ProductMediaController {
  constructor(private readonly productMediaService: ProductMediaService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Body() createProductMediaDto: CreateProductMediaDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.productMediaService.create(createProductMediaDto, file);
  }

  @Get()
  findAll(@Query() productMediaPaginationDto: ProductMediaPaginationDto) {
    return this.productMediaService.findAll(productMediaPaginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productMediaService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Param('id') id: number,
    @Body() updateProductMediaDto: UpdateProductMediaDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.productMediaService.update(+id, updateProductMediaDto, file);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productMediaService.remove(+id);
  }
}
