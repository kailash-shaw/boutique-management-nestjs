import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
export class CreatePaymentTermDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsString()
  term_name: string;

  @IsOptional()
  @IsString()
  term_for: string;

  @IsOptional()
  @IsString()
  days: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
