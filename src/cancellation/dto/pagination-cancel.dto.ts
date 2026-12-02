import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

import { Type } from 'class-transformer';

export class CancelPaginationDto extends PartialType(PaginationQueryParamsDto) {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  order_id?: number;

  @IsOptional()
  @IsString()
  order_number?: string;

  @IsOptional()
  @IsDateString()
  refund_start_date?: string;

  @IsOptional()
  @IsDateString()
  refund_end_date?: string;
}
