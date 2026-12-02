import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class CreateOrderShipmentDto {
  @IsNotEmpty()
  @IsNumber()
  order_id: number;

  @IsNotEmpty()
  @IsNumber()
  shipping_provider_id: number;

  @IsOptional()
  @IsString()
  delivery_method: string;

  @IsOptional()
  @IsDateString()
  delivery_date: Date;

  @IsOptional()
  @IsString()
  shipping_tracking_info: string;

  @IsOptional()
  @IsString()
  shipping_note: string;

  @IsOptional()
  @IsNumber()
  shipping_amount: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderDeliveryDto)
  orderDelivery: OrderDeliveryDto[];
}

export class OrderDeliveryDto {
  @IsOptional()
  @IsNumber()
  order_shipment_id?: number | null;

  @IsNotEmpty()
  @IsNumber()
  line_item_id: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  quantity: number;
}
