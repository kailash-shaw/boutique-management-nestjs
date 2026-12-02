import { IsArray, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class ProductCollectionDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  prod_id: number;

  @IsNotEmpty()
  @IsArray()
  productCollections: [number];
}
export class CollectionMultiProductDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  collection_id: number;

  @IsNotEmpty()
  @IsNumber()
  product_id: number;
}
