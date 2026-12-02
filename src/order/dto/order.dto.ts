import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CreateProductMediaDto } from '../../product-media/dto';

export class OrderDto {
  @IsNotEmpty()
  @IsDateString()
  order_date: Date;

  @IsOptional()
  @IsString()
  invoice_no: string;

  @IsNotEmpty()
  @IsNumber()
  client_id: number;

  @IsOptional()
  @IsString()
  country: string;

  @IsOptional()
  @IsNumber()
  net_order_amount: number;

  @IsOptional()
  @IsNumber()
  due_amount: number;

  @IsOptional()
  @IsNumber()
  payment_method_id: number;

  @IsOptional()
  @IsNumber()
  payment_term_id: number;

  @IsOptional()
  @IsString()
  order_instruction: string;

  @IsOptional()
  @IsNumber()
  is_delivered: number;

  @IsOptional()
  @IsNumber()
  is_paid: number;

  @IsOptional()
  @IsNumber()
  pickup_store: number;

  @IsOptional()
  @IsString()
  delivery_method: string;

  @IsOptional()
  @IsDateString()
  ordered_delivery_date: Date;

  @IsOptional()
  @IsNumber()
  shipping_provider_id: number;

  @IsOptional()
  @IsString()
  shipping_tracking_info: string;

  @IsOptional()
  @IsString()
  shipping_note: string;

  @IsOptional()
  @IsDateString()
  shipping_date: Date;

  @IsOptional()
  @IsNumber()
  shipping_amount: number;

  @IsOptional()
  @IsNumber()
  requires_gst: number;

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
  tds: number;

  @IsOptional()
  @IsString()
  shopify_order_id: string;

  @IsOptional()
  @IsString()
  order_ref_no?: string;

  @IsOptional()
  @IsNumber()
  sales_man_id: number;

  @IsOptional()
  @IsNumber()
  order_type: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}

export class OrderLineItemDto {
  @IsOptional()
  @IsNumber()
  order_id: number;

  @IsOptional()
  @IsNumber()
  prod_id: number;

  @IsOptional()
  @IsString()
  line_item_sku: string;

  @IsOptional()
  @IsString()
  line_item_title: string;

  @IsOptional()
  @IsString()
  line_item_description: string;

  @IsOptional()
  @IsNumber()
  igst: number;

  @IsOptional()
  @IsNumber()
  cgst: number;

  @IsOptional()
  @IsNumber()
  sgst: number;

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
  quantity: number;

  @IsOptional()
  @IsNumber()
  line_item_unit_price: number;

  @IsOptional()
  @IsNumber()
  line_item_cost_price: number;

  @IsOptional()
  @IsNumber()
  gross_sale_price: number;

  @IsOptional()
  @IsString()
  line_item_order_desc: string;

  @IsOptional()
  @IsString()
  shopify_order_id: string;

  @IsNotEmpty()
  @IsNumber()
  delivery_status: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductMediaDto)
  orderLineItemMedia: CreateProductMediaDto[];
}

export class CreateOrderDto extends OrderDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderLineItemDto)
  orderLineItem: OrderLineItemDto[];
}

export class UpdateOrderLineItemDto extends OrderLineItemDto {
  @IsOptional()
  @IsNumber()
  id: number;
}

export class UpdateOrderDto extends OrderDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateOrderLineItemDto)
  orderLineItem: UpdateOrderLineItemDto[];
}
