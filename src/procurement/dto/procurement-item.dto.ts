// import {
//   IsDateString,
//   IsNotEmpty,
//   IsNumber,
//   IsNumberString,
//   IsOptional,
//   IsString,
// } from 'class-validator';

// export class ProcurementItemDto {

//   @IsOptional()
//   @IsNumber()
//   status: number;
// }
import { CreateProductMediaDto } from '../../product-media/dto';

import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
  IsArray,
} from 'class-validator';

export class ProcurementItemDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  po_id: number;

  @IsOptional()
  @IsString()
  item_sku: string;

  @IsOptional()
  @IsString()
  item_title: string;

  @IsOptional()
  @IsString()
  item_desc: string;

  @IsOptional()
  @IsString()
  uom: string;

  @IsOptional()
  @IsNumber()
  qty: number;

  @IsOptional()
  @IsNumber()
  due_qty: number;

  @IsOptional()
  @IsNumber()
  item_unit_price: number;

  @IsOptional()
  @IsNumber()
  cgst: number;

  @IsOptional()
  @IsNumber()
  sgst: number;

  @IsOptional()
  @IsNumber()
  igst: number;

  @IsOptional()
  @IsNumber()
  cgst_percentage: number;

  @IsOptional()
  @IsNumber()
  sgst_percentage: number;

  @IsOptional()
  @IsNumber()
  igst_percentage: number;

  @IsOptional()
  @IsNumber()
  gross_purchase_price: number;

  @IsOptional()
  @IsDateString()
  fulfillment_request_date: Date;

  @IsOptional()
  @IsDateString()
  expected_fulfillment_date: Date;

  @IsNotEmpty()
  @IsNumber()
  vendor_type_id: number;

  @IsOptional()
  @IsNumber()
  fulfillment_status: number;
  //0->pending, 2-> WIP, 3->Ready, 4->Delivery in Progress, 1->Completed

  @IsOptional()
  @IsNumber()
  status: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementItemVendorTypeRelDto)
  procurementVendorType: ProcurementItemVendorTypeRelDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductMediaDto)
  poLineItemMedia: CreateProductMediaDto[];
}

export class ProcurementItemVendorTypeRelDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  procurement_item_id: number;

  @IsNotEmpty()
  @IsNumber()
  vendor_type_id: number;

  @IsOptional()
  @IsNumber()
  fulfillment_status: number;
}

export class ProcurementItemStatusUpdateDTO {
  @IsNotEmpty()
  @IsNumber()
  fulfillment_status: number;
  //0->pending, 2-> WIP, 3->Ready, 4->Delivery in Progress, 1->Completed
}
