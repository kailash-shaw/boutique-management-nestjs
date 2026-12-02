import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProcurementItemDto } from '../dto';

export class ProcurementPoDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  procurement_id: number;

  @IsOptional()
  @IsString()
  po_number: string;

  @IsOptional()
  @IsNumber()
  order_line_item_id: number;

  @IsOptional()
  @IsString()
  item_name: string;

  @IsNotEmpty()
  @IsDateString()
  po_date?: Date | null;

  @IsOptional()
  @IsDateString()
  expected_delivery_date?: Date | null;

  @IsNotEmpty()
  @IsNumber()
  vendor_id: number;

  @IsOptional()
  @IsNumber()
  po_status: number;
  //0->pending, 2-> WIP, 3->Ready, 4->Delivery in Progress, 1->Completed

  @IsOptional()
  @IsNumber()
  payment_status: number;

  @IsOptional()
  @IsNumber()
  delivery_status: number;

  @IsNotEmpty()
  @IsNumber()
  gst_type: number;

  @IsOptional()
  @IsNumber()
  sgst: number;

  @IsOptional()
  @IsNumber()
  cgst: number;

  @IsOptional()
  @IsNumber()
  igst: number;

  @IsOptional()
  @IsNumber()
  shipping_amount: number;

  @IsOptional()
  @IsString()
  shipping_note: string;

  @IsOptional()
  @IsString()
  shipping_tracking_info: string;

  @IsOptional()
  @IsNumber()
  gross_procurement_amount: number;

  @IsOptional()
  @IsNumber()
  due_amount: number;

  @IsOptional()
  @IsNumber()
  payment_terms_id: number;

  /*
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementPoVendorTypeRelDto)
  procurementPoVendorType: ProcurementPoVendorTypeRelDto[];
  */
}

export class UpdateProcurementPoDto extends ProcurementPoDto {
  /*
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementPoVendorTypeRelDto)
  procurementPoVendorType: ProcurementPoVendorTypeRelDto[];
*/

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementItemDto)
  procurementItem: ProcurementItemDto[];
}

export class ProcurementPoVendorTypeRelDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  po_id: number;

  @IsNotEmpty()
  @IsNumber()
  vendor_type_id: number;

  @IsOptional()
  @IsNumber()
  fulfillment_status: number;
}
