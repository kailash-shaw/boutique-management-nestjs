import { PartialType } from '@nestjs/mapped-types';
import { CreateGstClassDto } from './create-gst-class.dto';

export class UpdateGstClassDto extends PartialType(CreateGstClassDto) {}
