import {
  IsArray,
  IsBoolean,
  IsDate,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  isObject,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class ForgetPasswordDto {
  @IsNotEmpty()
  @IsString()
  email: string;
}
