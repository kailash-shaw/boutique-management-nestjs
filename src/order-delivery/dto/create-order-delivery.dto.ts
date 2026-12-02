import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateOrderDeliveryDto {
  @IsOptional()
  @IsNumber()
  id: number;
  @IsOptional()
  @IsNumber()
  shipping_provider_id: number;

  @IsNotEmpty()
  @IsNumber()
  order_shipment_id?: number | null;

  @IsNotEmpty()
  @IsNumber()
  line_item_id: number;

  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  quantity: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
