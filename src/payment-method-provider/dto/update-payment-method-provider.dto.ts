import { PartialType } from '@nestjs/mapped-types';
import { CreatePaymentMethodProviderDto } from './create-payment-method-provider.dto';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdatePaymentMethodProviderDto extends PartialType(
  CreatePaymentMethodProviderDto,
) {
  @IsNotEmpty()
  @IsNumber()
  id: number;
}
