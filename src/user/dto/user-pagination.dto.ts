import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsNumber, IsOptional, IsString } from 'class-validator';

import { Type } from 'class-transformer';

export class UserPaginationDto extends PartialType(PaginationQueryParamsDto) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  company_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  user_type?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  status?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  primary_ph_no?: string;
}
