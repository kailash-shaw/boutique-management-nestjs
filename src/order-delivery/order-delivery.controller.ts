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
import { OrderDeliveryService } from './order-delivery.service';
import {
  CreateOrderDeliveryDto,
  UpdateOrderDeliveryDto,
  OrderDeliveryPaginationDto,
} from './dto';

@Controller('order-delivery')
export class OrderDeliveryController {
  constructor(private readonly orderDeliveryService: OrderDeliveryService) {}

  @Post()
  create(@Body() createOrderDeliveryDto: CreateOrderDeliveryDto) {
    return this.orderDeliveryService.create(createOrderDeliveryDto);
  }

  @Get()
  findAll(@Query() dto: OrderDeliveryPaginationDto) {
    return this.orderDeliveryService.findAll(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log(55555555);

    return this.orderDeliveryService.findOne(+id);
  }
  @Get('sum/:lineItemId')
  lineItemDeliverySum(@Param('lineItemId') lineItemId: string) {
    return this.orderDeliveryService.lineItemDeliverySum(+lineItemId);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateOrderDeliveryDto) {
    return this.orderDeliveryService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderDeliveryService.remove(+id);
  }
}
