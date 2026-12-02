import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
export class UserRoleDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  role_id: number;

  @IsNotEmpty()
  @IsNumber()
  user_id: number;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
