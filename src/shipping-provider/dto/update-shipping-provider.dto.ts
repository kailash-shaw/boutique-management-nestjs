import { PartialType } from '@nestjs/mapped-types';
import { CreateShippingProviderDto } from './create-shipping-provider.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdateShippingProviderDto extends PartialType(
  CreateShippingProviderDto,
) {}
