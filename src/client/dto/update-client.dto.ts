import { PartialType } from '@nestjs/mapped-types';
import { CreateClientDto } from '../dto';

import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { UpdateClientContactDto } from '../dto';

export class UpdateClientDto extends PartialType(CreateClientDto) {
  @IsNotEmpty()
  @IsNumber()
  id: number;

  // @IsOptional()
  // clientContacts: UpdateClientContactDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateClientContactDto)
  clientContacts: UpdateClientContactDto[];
}
