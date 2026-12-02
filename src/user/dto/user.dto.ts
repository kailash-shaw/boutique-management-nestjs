import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { UserType } from '../../common/enum/user-type.enum';

export class UserDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  company_id: number;

  @IsOptional()
  @IsEnum(UserType)
  user_type?: number;

  @IsOptional()
  @IsString()
  password?: string;

  @IsNotEmpty()
  @IsString()
  first_name: string;

  @IsOptional()
  @IsString()
  middle_name?: string;

  @IsOptional()
  @IsString()
  last_name?: string;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  primary_ph_no: string;

  @IsOptional()
  @IsString()
  phone_no: string;

  @IsOptional()
  @IsString()
  addl_ph_no: string;

  @IsOptional()
  @IsString()
  whatsapp_no: string;

  @IsOptional()
  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  gender: string;

  @IsOptional()
  @IsString()
  image: string;

  @IsOptional()
  @IsString()
  aadhar_no: string;

  @IsOptional()
  @IsString()
  pan_no: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
