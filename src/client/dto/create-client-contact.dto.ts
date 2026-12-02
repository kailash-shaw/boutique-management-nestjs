import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateClientContactDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  client_id: number;

  @IsOptional()
  @IsString()
  fname: string;

  @IsOptional()
  @IsString()
  lname: string;

  @IsOptional()
  @IsString()
  ph_no1: string;

  @IsOptional()
  @IsString()
  ph_no2: string;

  @IsOptional()
  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  whatsapp_number: string;

  @IsOptional()
  @IsDateString()
  bday: Date;

  @IsOptional()
  @IsDateString()
  aday: Date;

  @IsOptional()
  @IsNumber()
  is_primary: number;

  @IsOptional()
  @IsNumber()
  status: number;
}
