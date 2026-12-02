import {
  IsBoolean,
  IsBooleanString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { sortVal } from '../enum';

export class PaginationQueryParamsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  readonly limit?: number = 25;

  @IsOptional()
  @IsString()
  readonly search?: string = '';

  @IsOptional()
  @IsEnum(sortVal)
  readonly sortDirection: sortVal;

  @IsOptional()
  @IsString()
  readonly sort: string = '';
}
