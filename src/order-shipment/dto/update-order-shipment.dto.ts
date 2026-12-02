import { PartialType } from '@nestjs/mapped-types';
import { CreateOrderShipmentDto } from './create-order-shipment.dto';

export class UpdateOrderShipmentDto extends PartialType(CreateOrderShipmentDto) {}
