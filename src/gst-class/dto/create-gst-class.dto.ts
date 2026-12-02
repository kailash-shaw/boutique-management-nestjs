import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateGstClassDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsString()
  gst_class_name: string;

  @IsNotEmpty()
  @IsNumber()
  percentage: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
