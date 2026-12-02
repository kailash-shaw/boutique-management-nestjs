import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  cat_id: number;

  @IsOptional()
  @IsNumber()
  gst_class_id: number;

  @IsNotEmpty()
  @IsString()
  p_title: string;

  @IsOptional()
  @IsString()
  p_desc: string;

  @IsOptional()
  @IsString()
  sku: string;

  @IsOptional()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  sale_price: number;

  @IsOptional()
  @IsNumber()
  cost_price: number;

  @IsOptional()
  @IsNumber()
  wholesale_price: number;

  @IsOptional()
  @IsNumber()
  unit_inr_price: number;

  @IsOptional()
  @IsNumber()
  unit_usd_price: number;

  @IsOptional()
  @IsNumber()
  is_include_gst: number;

  @IsOptional()
  @IsString()
  brand: string;

  @IsOptional()
  @IsString()
  uom_weight: string;

  @IsOptional()
  @IsString()
  weight: string;

  @IsOptional()
  @IsString()
  uom_length: string;

  @IsOptional()
  @IsString()
  height: string;

  @IsOptional()
  @IsString()
  shopify_line_item_id: string;

  @IsOptional()
  @IsString()
  shopify_sku: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
