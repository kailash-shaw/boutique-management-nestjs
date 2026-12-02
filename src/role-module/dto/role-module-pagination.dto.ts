import { PartialType } from '@nestjs/mapped-types';
import { PaginationQueryParamsDto } from '../../common/dto';

import { IsNumber, IsOptional } from 'class-validator';

import { Type } from 'class-transformer';

export class RoleModulePaginationDto extends PartialType(
  PaginationQueryParamsDto,
) {
  /***:- add extra search field  -:***/
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  role_id?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  module_id?: number;
}
