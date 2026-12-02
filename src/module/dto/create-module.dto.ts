import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateModuleDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsString()
  module_name: string;

  @IsOptional()
  @IsNumber()
  parent_id: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
