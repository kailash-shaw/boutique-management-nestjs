import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import {
  IsArray,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

import { Type } from 'class-transformer';

export class VendorPaginationDto extends PartialType(PaginationQueryParamsDto) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsString() // Ensure each value is a number
  vendor_type?: string; // Filter by multiple vendor type IDs

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  category_id?: number; // Filter by category ID

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_terms_id?: number;

  @IsOptional()
  @IsString()
  vendor_name?: string;

  @IsOptional()
  @IsString()
  contact_primary_ph_no?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  status?: number;
}
