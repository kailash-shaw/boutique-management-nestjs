import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';
import { AuthGuard } from 'src/auth/auth.guard';
@UseGuards(AuthGuard)
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Get()
  findAll(@Query() status?: any) {
    return this.categoryService.findAll(status);
  }

  @Get('vendor-category-list')
  vendorCategoryList(@Query() query?: any) {
    return this.categoryService.vendorCategoryList(query);
  }

  @Get('sub-sub-list')
  getSubSubList(@Query() query?: any) {
    return this.categoryService.getSubSubList(query);
  }

  @Get('subcategory/:id')
  findSubCategory(@Param('id') id: string) {
    return this.categoryService.findSubCategory(+id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(+id, updateCategoryDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoryService.remove(+id);
  }
}
