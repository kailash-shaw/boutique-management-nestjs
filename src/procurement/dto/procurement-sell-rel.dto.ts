import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateProcurementDto } from '../dto';

export class ProcurementSellRelDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  sell_order_id: number;

  @IsOptional()
  @IsNumber()
  procurement_id?: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProcurementDto)
  procurements: CreateProcurementDto[];
}
