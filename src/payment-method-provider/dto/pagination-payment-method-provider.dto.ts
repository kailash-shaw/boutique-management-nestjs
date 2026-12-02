import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import {
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

import { Type } from 'class-transformer';

export class PaymentMethodProviderPaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  payment_method_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  client_id?: number;

  @IsOptional()
  @IsString()
  account_type?: string;

  @IsOptional()
  @IsString()
  account_no?: string;

  @IsOptional()
  @IsString()
  account_name?: string;

  @IsOptional()
  @IsString()
  ifsc_code?: string;

  @IsOptional()
  @IsString()
  bank_name?: string;

  @IsOptional()
  @IsString()
  branch_name?: string;

  @IsOptional()
  @IsNumberString()
  status?: number;
}
