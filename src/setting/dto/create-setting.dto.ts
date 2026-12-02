import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateSettingDto {
  @IsNotEmpty()
  @IsString()
  setting_var: string;

  @IsNotEmpty()
  @IsString()
  var_title: string;

  @IsOptional()
  @IsNumber()
  ubound: number;

  @IsOptional()
  @IsNumber()
  lbound: number;

  @IsOptional()
  @IsString()
  var_val: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}

export class settingVarible {
  @IsNotEmpty()
  @IsArray()
  setting_var: [];
}
