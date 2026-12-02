import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import {
  IsDate,
  IsDateString,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

import { Type } from 'class-transformer';

export class OrderPaginationDto extends PartialType(PaginationQueryParamsDto) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsString()
  order_no?: string;

  @IsOptional()
  @IsNumberString()
  status?: number;

  @IsOptional()
  @IsNumberString()
  is_paid?: number;

  @IsOptional()
  @IsString()
  client_id?: string;

  @IsOptional()
  @IsString()
  requires_gst?: string;

  @IsOptional()
  @IsString()
  order_type?: string;

  @IsOptional()
  @IsString()
  invoice_no?: string;

  @IsOptional()
  @IsString()
  sales_man_id?: string;

  @IsOptional()
  @IsString()
  payment_expired?: string;

  @IsOptional()
  @IsDateString()
  order_start_date?: Date;

  @IsOptional()
  @IsDateString()
  order_end_date?: Date;

  @IsOptional()
  @IsDateString()
  ordered_delivery_start_date?: Date;

  @IsOptional()
  @IsDateString()
  ordered_delivery_end_date?: Date;

  @IsOptional()
  @IsDateString()
  shipping_start_date?: Date;

  @IsOptional()
  @IsDateString()
  shipping_end_date?: Date;
}
export class OrderSummeryDto extends PartialType(OrderPaginationDto) {
  /***:- add extra search field  -:***/
}
