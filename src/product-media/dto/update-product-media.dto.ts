import { PartialType } from '@nestjs/mapped-types';
import { CreateProductMediaDto } from './create-product-media.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateProductMediaDto extends PartialType(CreateProductMediaDto) {
  @IsNotEmpty()
  @IsNumber()
  id: number;
}
