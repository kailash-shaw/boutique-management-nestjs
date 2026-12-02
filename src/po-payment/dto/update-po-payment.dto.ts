import { PartialType } from '@nestjs/mapped-types';
import { CreatePoPaymentDto } from '../dto';

export class UpdatePoPaymentDto extends PartialType(CreatePoPaymentDto) {}
