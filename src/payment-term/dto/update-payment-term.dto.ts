import { PartialType } from '@nestjs/mapped-types';
import { CreatePaymentTermDto } from './create-payment-term.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdatePaymentTermDto extends PartialType(CreatePaymentTermDto) {
  @IsNotEmpty()
  @IsNumber()
  id: number;
}
