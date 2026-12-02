import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateShippingProviderDto {
  @IsNotEmpty()
  @IsString()
  shipping_comp_name: string;

  @IsOptional()
  @IsString()
  ph_no: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
