import { PartialType } from '@nestjs/mapped-types';
import { CreateDeductionReasonDto } from './create-deduction-reason.dto';

export class UpdateDeductionReasonDto extends PartialType(CreateDeductionReasonDto) {}
