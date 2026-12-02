import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
  @IsNotEmpty()
  @IsString()
  role_name: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
