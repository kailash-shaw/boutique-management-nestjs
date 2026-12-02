import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsDateString, IsNumber, IsOptional } from 'class-validator';

import { Type } from 'class-transformer';

export class OrderShipmentPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  order_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  shipping_provider_id?: number;

  @IsOptional()
  @IsDateString()
  delivery_date?: string;
}
