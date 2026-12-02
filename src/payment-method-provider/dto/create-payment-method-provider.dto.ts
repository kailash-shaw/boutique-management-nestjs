import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { AccountType } from '../../common/enum';

export class CreatePaymentMethodProviderDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsNotEmpty()
  @IsNumber()
  payment_method_id: number;

  @IsOptional()
  @IsNumber()
  vendor_id: number;

  @IsOptional()
  @IsNumber()
  client_id: number;

  @IsOptional()
  @IsString()
  account_name?: string | null;

  @IsOptional()
  @IsString()
  account_no?: string | null;

  @IsOptional()
  @IsString()
  swift_code?: string | null;

  @IsOptional()
  @IsString()
  ifsc_code?: string | null;

  @IsOptional()
  @IsString()
  bank_name?: string | null;

  @IsOptional()
  @IsString()
  branch_name?: string | null;

  @IsOptional()
  @IsString()
  address?: string | null;

  @IsOptional()
  @IsString()
  city?: string | null;

  @IsOptional()
  @IsString()
  category_name?: string | null;

  @IsOptional()
  @IsString()
  state?: string | null;

  @IsOptional()
  @IsString()
  zipcode?: string | null;

  @IsOptional()
  @IsString()
  country?: string | null;

  @IsOptional()
  @IsString()
  contact_person_name?: string | null;

  @IsOptional()
  @IsString()
  phone_primary?: string | null;

  @IsOptional()
  @IsString()
  phone_addl?: string | null;

  @IsOptional()
  @IsString()
  email?: string | null;

  @IsOptional()
  @IsEnum(AccountType)
  account_type?: AccountType;

  @IsOptional()
  @IsString()
  alias_name?: string | null;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}
