import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import {
  IsDateString,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

import { Type } from 'class-transformer';

export class PoPaymentPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  procurement_po_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  po_payment_id?: number;

  @IsOptional()
  @IsString()
  money_receipt_no?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  vendor_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_method_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_method_account_id?: number;

  @IsOptional()
  @IsDateString()
  payment_start_date?: string;

  @IsOptional()
  @IsDateString()
  payment_end_date?: string;

  @IsOptional()
  @IsString()
  po_number?: string;

  @IsOptional()
  @IsString()
  bill_number?: string;

  @IsOptional()
  @IsString()
  vendor_name?: string;

  @IsOptional()
  @IsNumberString()
  status?: number;
}
