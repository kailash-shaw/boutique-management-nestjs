import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { OrderShipmentService } from './order-shipment.service';
import {
  CreateOrderShipmentDto,
  UpdateOrderShipmentDto,
  OrderShipmentPaginationDto,
} from './dto';
import {} from './dto/update-order-shipment.dto';

@Controller('order-shipment')
export class OrderShipmentController {
  constructor(private readonly orderShipmentService: OrderShipmentService) {}

  @Post()
  create(@Body() createOrderShipmentDto: CreateOrderShipmentDto) {
    return this.orderShipmentService.create(createOrderShipmentDto);
  }

  @Get()
  findAll(@Query() dto: OrderShipmentPaginationDto) {
    return this.orderShipmentService.findAll(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderShipmentService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateOrderShipmentDto: UpdateOrderShipmentDto,
  ) {
    return this.orderShipmentService.update(+id, updateOrderShipmentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderShipmentService.remove(+id);
  }
}
