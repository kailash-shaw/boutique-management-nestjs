import { PartialType } from '@nestjs/mapped-types';
import { CreateProcurementDto } from '../dto';
import { IsArray, IsObject, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProcurementItemDto } from '../dto';
export class UpdateProcurementDto extends PartialType(CreateProcurementDto) {
  @IsOptional()
  @IsObject()
  @ValidateNested({ each: true })
  @Type(() => ProcurementItemDto)
  procurementItems: ProcurementItemDto;
}
