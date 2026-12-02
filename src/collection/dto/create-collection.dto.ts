import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCollectionDto {
  @IsOptional()
  id: number;

  @IsNotEmpty()
  @IsString()
  collection_name: string;

  @IsOptional()
  @IsNumber()
  total_prod_count: number;

  @IsOptional()
  @IsDateString()
  start_date: Date;

  @IsOptional()
  @IsDateString()
  end_date: Date;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
