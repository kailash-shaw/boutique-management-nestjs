import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class VendorDto {
  @IsNotEmpty()
  @IsString()
  vendor_name: string;

  // @IsOptional()
  // @IsNumber()
  // is_gst: number;

  // @IsOptional()
  // @IsNumber()
  // is_gst_split: number;

  @IsOptional()
  @IsNumber()
  gst_type: number;

  @IsOptional()
  @IsNumber()
  state_id: number;

  @IsOptional()
  @IsString()
  gst_no: string;

  @IsOptional()
  @IsNumber()
  default_payment_terms_id: number;

  // @IsOptional()
  // @IsString()
  // upi_id: string;

  @IsOptional()
  @IsString()
  category_service_desc: string;

  @IsNotEmpty()
  @IsNumber()
  status: number;
}

export class CreateVendorDto extends VendorDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VendorTypeRelDto)
  vendorTypes: VendorTypeRelDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VendorContactDto)
  vendorContacts: VendorContactDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VendorCategpryServDto)
  vendorcategories: VendorCategpryServDto[];
}

export class UpdateVendorDto extends VendorDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatevendorTypeRelDto)
  vendorTypes: UpdatevendorTypeRelDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateVendorContactDto)
  vendorContacts: UpdateVendorContactDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateVendorCategpryServDto)
  vendorcategories: UpdateVendorCategpryServDto[];
}

export class VendorTypeRelDto {
  @IsNotEmpty()
  @IsNumber()
  vendor_type_id: number;

  @IsOptional()
  @IsNumber()
  is_primary: number;
}

export class UpdatevendorTypeRelDto extends VendorTypeRelDto {
  @IsNotEmpty()
  @IsNumber()
  vendor_id: number;
}

export class VendorContactDto {
  @IsOptional()
  @IsString()
  contact_fname: string;

  @IsOptional()
  @IsString()
  contact_lname: string;

  @IsOptional()
  @IsString()
  contact_address: string;

  @IsOptional()
  @IsString()
  contact_primary_ph_no: string;

  @IsOptional()
  @IsString()
  contact_addl_ph_no: string;

  @IsOptional()
  @IsString()
  contact_email: string;

  @IsOptional()
  @IsString()
  whatsapp_no: string;
}

export class UpdateVendorContactDto extends VendorContactDto {
  @IsNumber()
  vendor_id: number;
}

export class VendorCategpryServDto {
  @IsNotEmpty()
  @IsNumber()
  cat_id: number;
}

export class UpdateVendorCategpryServDto extends VendorCategpryServDto {
  @IsNotEmpty()
  @IsNumber()
  vendor_id: number;
}
