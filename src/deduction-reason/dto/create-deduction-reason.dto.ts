import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateDeductionReasonDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsString()
  reason_title: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
