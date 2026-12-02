import { Module } from '@nestjs/common';
import { CollectionService } from './collection.service';
import { CollectionController } from './collection.controller';
import { Collection, ProductCollection } from './entities';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductModule } from '../product/product.module';
import { helper } from '../common/helpers';

@Module({
  imports: [
    ProductModule,
    TypeOrmModule.forFeature([Collection, ProductCollection]),
  ],
  controllers: [CollectionController],
  providers: [CollectionService, helper],
})
export class CollectionModule {}
