import { IsNotEmpty, IsNumber, IsNumberString } from 'class-validator';
import { CreateClientContactDto } from '../dto';

export class UpdateClientContactDto extends CreateClientContactDto {
  @IsNotEmpty()
  @IsNumber()
  id: number;
}
