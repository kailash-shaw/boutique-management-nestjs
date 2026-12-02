import { CollectionService } from './collection.service';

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

import {
  CreateCollectionDto,
  UpdateCollectionDto,
  ProductCollectionDto,
  CollectionMultiProductDto,
} from './dto';
import { AuthGuard } from 'src/auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('collection')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Post('products')
  productCollection(@Body() createClientTypeDto: ProductCollectionDto) {
    return this.collectionService.productCollection(createClientTypeDto);
  }

  @Post('multi-products')
  collectionMultiProduct(@Body() dto: [CollectionMultiProductDto]) {
    return this.collectionService.collectionMultiProduct(dto);
  }

  @Post()
  create(@Body() createClientTypeDto: CreateCollectionDto) {
    return this.collectionService.create(createClientTypeDto);
  }

  @Get('multi-prod-list/:id')
  prodCollectionList(@Param('id') id?: number) {
    return this.collectionService.prodCollectionList(+id);
  }

  @Get()
  findAll(@Query() query?: any) {
    return this.collectionService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.collectionService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateClientTypeDto: UpdateCollectionDto,
  ) {
    return this.collectionService.update(+id, updateClientTypeDto);
  }

  @Delete('multi-product/:id')
  removeMultiProduct(@Param('id') id: string) {
    return this.collectionService.removeMultiProduct(+id);
  }

  @Delete('multi-collections/:collectionID/:prodId')
  removeMultiCollections(
    @Param('collectionID') collectionID: string,
    @Param('prodId') prodId: string,
  ) {
    return this.collectionService.removeMultiCollections(
      +collectionID,
      +prodId,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.collectionService.remove(+id);
  }
}
