import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';
export class CreateProductMediaDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumberString()
  prod_id?: number;

  @IsOptional()
  @IsNumberString()
  order_line_item_id?: number;

  @IsOptional()
  @IsNumberString()
  procurement_item_id?: number;

  @IsOptional()
  @IsString()
  media_type?: string | null;

  @IsOptional()
  @IsString()
  file_name?: string | null;

  @IsOptional()
  @IsNumberString()
  is_primary?: number;

  @IsNotEmpty()
  @IsNumberString()
  status: number;
}
