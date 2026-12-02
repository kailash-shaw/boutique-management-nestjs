import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class VendorTypeDto {
  @IsNotEmpty()
  @IsString()
  type_name: string;

  @IsNotEmpty()
  @IsNumber()
  seq_no: number;

  @IsOptional()
  @IsNumber()
  gst_percentage1: number;

  @IsOptional()
  @IsNumber()
  gst_percentage2: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
