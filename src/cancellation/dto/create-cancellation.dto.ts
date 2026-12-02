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

export class CreateCancellationDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  order_id?: number;

  @IsOptional()
  @IsDateString()
  cancel_date: Date;

  @IsOptional()
  @IsString()
  credit_invoice_no: string;

  @IsOptional()
  @IsNumber()
  refund_amount: number;

  @IsOptional()
  @IsNumber()
  shipping_charge: number;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsNumber()
  is_fully_cancelled?: number;

  @IsOptional()
  @IsNumber()
  refund_status: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CancellationDetailDto)
  cancellationDetail: CancellationDetailDto[];
}

export class CancellationDetailDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsNumber()
  slot_id?: number | null;

  @IsOptional()
  @IsNumber()
  line_item_id?: number;

  @IsOptional()
  @IsNumber()
  returned_qty?: number;

  @IsOptional()
  @IsNumber()
  cancelled_qty?: number;

  @IsOptional()
  @IsNumber()
  replaced_qty?: number;

  @IsNotEmpty()
  @IsNumber()
  refund_amount: number;

  @IsOptional()
  @IsNumber()
  status: number;
}
