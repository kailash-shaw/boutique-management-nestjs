import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

import { Type } from 'class-transformer';

export class ProcurementsPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  procurement_type?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  procurement_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  user_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  vendor_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_terms_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  vendor_type_id?: number;

  @IsOptional()
  @IsString()
  po_number?: string;

  @IsOptional()
  @IsString()
  order_number?: string;

  @IsOptional()
  @IsDateString()
  expected_delivery_st_date?: Date | null;

  @IsOptional()
  @IsDateString()
  expected_delivery_end_date?: Date | null;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_status?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  delivery_status?: number;
}
