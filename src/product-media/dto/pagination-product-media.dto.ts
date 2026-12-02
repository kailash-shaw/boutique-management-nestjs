import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsNumber, IsOptional } from 'class-validator';

import { Type } from 'class-transformer';

export class ProductMediaPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  is_primary?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  prod_id?: number;
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  order_line_item_id?: number;
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  procurement_item_id?: number;
}
