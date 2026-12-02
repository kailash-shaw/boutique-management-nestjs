import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsNumber, IsOptional } from 'class-validator';

import { Type } from 'class-transformer';

export class OrderDeliveryPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  line_item_id?: number; // Filter by client type ID

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  shipping_provider_id?: number; // Filter by client type ID
}
