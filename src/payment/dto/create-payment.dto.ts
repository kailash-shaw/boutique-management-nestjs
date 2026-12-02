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

export class CreatePaymentDto {
  @IsOptional()
  @IsNumber()
  client_id: number;

  @IsOptional()
  @IsNumber()
  vendor_id?: number;

  @IsOptional()
  @IsNumber()
  payment_method_id: number;

  @IsOptional()
  @IsNumber()
  payment_method_account_id: number;

  @IsOptional()
  @IsNumber()
  vendor_payment_method_account_id: number;

  @IsOptional()
  @IsNumber()
  vendor_payment_method_id: number;

  @IsOptional()
  @IsNumber()
  deduction_reason_id?: number;

  @IsOptional()
  @IsString()
  other_reason: string;

  @IsOptional()
  @IsDateString()
  payment_date: Date;

  @IsOptional()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  tds_charges: number;

  @IsOptional()
  @IsNumber()
  prev_balance?: number;

  @IsOptional()
  @IsNumber()
  previous_amount?: number;

  @IsOptional()
  @IsNumber()
  current_amount?: number;

  @IsOptional()
  @IsNumber()
  adv_amount: number;

  @IsOptional()
  @IsNumber()
  deducted_amount: number;

  @IsOptional()
  @IsString()
  adv_tt: string;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsString()
  bill_number: string;

  @IsOptional()
  @IsString()
  money_receipt_no: string;

  @IsOptional()
  @IsString()
  invoice_id: string;

  @IsOptional()
  @IsString()
  payment_type: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentDetailDto)
  paymentDetails: PaymentDetailDto[];
}

export class PaymentDetailDto {
  @IsOptional()
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsNumber()
  payment_id?: number | null;

  @IsOptional()
  @IsNumber()
  order_id?: number;

  @IsOptional()
  @IsNumber()
  procurement_id?: number;

  @IsOptional()
  @IsNumber()
  deduction_reason_id?: number;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  absorb_charges: number;

  @IsOptional()
  @IsNumber()
  tds_charges: number;

  @IsOptional()
  @IsNumber()
  status: number;
}
