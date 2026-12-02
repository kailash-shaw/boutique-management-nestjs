import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateClientTypeDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsString()
  type_name: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
