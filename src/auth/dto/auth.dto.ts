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
  } from "class-validator";

  export class AuthDto {
   
    @IsEmail()
    @IsNotEmpty()
    email: string;
  
    @IsString()
    @IsNotEmpty()
    password: string;
  }