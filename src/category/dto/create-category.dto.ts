import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CategoryType } from '../../common/enum/category-type.enum';
export class CreateCategoryDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsString()
  category_name: string;

  @IsOptional()
  @IsNumber()
  parent_id: number;

  @IsOptional()
  @IsEnum(CategoryType)
  type?: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
