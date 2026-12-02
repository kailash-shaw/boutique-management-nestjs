import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class PaymentMethodDto {
  @IsNotEmpty()
  @IsString()
  method_name: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
