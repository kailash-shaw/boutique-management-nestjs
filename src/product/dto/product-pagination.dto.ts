import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsNumber, IsOptional, IsString } from 'class-validator';

import { Type } from 'class-transformer';

export class ProductPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  cat_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  parent_id?: number;

  @IsOptional()
  @IsString()
  p_title?: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  status?: number;

  @IsOptional()
  @IsString()
  collection_type?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  collection_id?: number;
}
