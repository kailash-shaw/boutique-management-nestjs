import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProcurementPoDto, ProcurementItemDto } from '../dto';

export class ProcurementDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  sell_order_id: number;

  @IsOptional()
  @IsString()
  procurement_title: string;

  @IsOptional()
  @IsDateString()
  procurement_date?: string | null;

  @IsNotEmpty()
  @IsNumber()
  procurement_type: number;

  @IsOptional()
  @IsNumber()
  procurement_status: number;

  @IsNotEmpty()
  @IsNumber()
  user_id: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}

export class CreateProcurementDto extends ProcurementDto {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementPoDto)
  procurementPo: ProcurementPoDto[];

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProcurementItemDto)
  procurementItem: ProcurementItemDto[];
}
