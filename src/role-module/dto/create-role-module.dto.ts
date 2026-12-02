import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
export class CreateRoleModuleDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  role_id: number;

  @IsNotEmpty()
  @IsNumber()
  module_id: number;

  @IsOptional()
  @IsNumber()
  view: number;

  @IsOptional()
  @IsNumber()
  edit: number;

  @IsOptional()
  @IsNumber()
  add: number;

  @IsOptional()
  @IsNumber()
  delete: number;

  @IsOptional()
  @IsNumber()
  show_contact_info: number;

  @IsOptional()
  @IsNumber()
  show_financial_info: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
