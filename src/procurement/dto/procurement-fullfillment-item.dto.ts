import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProcurementFullfillmentItemDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  po_item_id: number;

  @IsOptional()
  @IsString()
  uom: string;

  @IsNotEmpty()
  @IsNumber()
  qty: number;

  @IsOptional()
  @IsString()
  delivery_method: string;

  @IsOptional()
  @IsDateString()
  shipped_on: Date;

  @IsOptional()
  @IsString()
  shipping_info: string;

  @IsOptional()
  @IsDateString()
  fulfillment_date: Date;

  @IsOptional()
  @IsNumber()
  status: number;
}


