import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';
import { IsOptional, IsString } from 'class-validator';

export class ShippingProviderPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsString()
  shipping_comp_name?: string;
}
