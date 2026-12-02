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
import { CreateClientContactDto } from '../dto';
export class CreateClientDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  ctype_id: number;

  @IsOptional()
  @IsNumber()
  state_id: number;

  @IsOptional()
  @IsNumber()
  default_payment_terms_id: number;

  @IsNotEmpty()
  @IsString()
  client_name: string;

  @IsOptional()
  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  pan_no: string;

  @IsOptional()
  @IsString()
  gst_no: string;

  @IsOptional()
  @IsString()
  country: string;

  @IsOptional()
  @IsDateString()
  reg_date?: Date | null;

  @IsNotEmpty()
  @IsNumber()
  status: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateClientContactDto)
  clientContacts: CreateClientContactDto[];
}
