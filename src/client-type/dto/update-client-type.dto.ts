import { PartialType } from '@nestjs/mapped-types';
import { CreateClientTypeDto } from './create-client-type.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateClientTypeDto extends PartialType(CreateClientTypeDto) {
  @IsNotEmpty()
  @IsNumber()
  id: number;
}
