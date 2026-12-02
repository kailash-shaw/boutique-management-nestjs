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
import { PaymentService } from './payment.service';
import {
  CreatePaymentDto,
  UpdatePaymentDto,
  PaymentPaginationDto,
  PaymentDetailDto,
} from './dto/';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.create(dto);
  }

  @Get()
  findAll(@Query() dto: PaymentPaginationDto) {
    return this.paymentService.findAll(dto);
  }

  @Get('balance/:clientId')
  crAndDrCount(@Param('clientId') clientId: number) {
    return this.paymentService.crAndDrCount(clientId);
  }
  @Get('total-order-due-amount/:clientId')
  totalOrderDueAmount(@Param('clientId') clientId: number) {
    return this.paymentService.totalOrderDueAmount(clientId);
  }

  @Get('detail/:id')
  findPaymentDetails(@Param('id') id: number) {
    return this.paymentService.findPaymentDetails(id);
  }

  @Get('order-due-amount/:orderId')
  orderDueAmount(@Param('orderId') orderId: number) {
    return this.paymentService.orderDueAmount(orderId);
  }

  @Get('last-payment-info/:clientId')
  lastPaymentInfo(@Param('clientId') clientId: number) {
    return this.paymentService.lastPaymentInfo(clientId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentService.findOne(+id);
  }

  @Patch('detail-update/:id')
  updatePaymentDetails(
    @Param('id') id: string,
    @Body() updatePaymentDto: PaymentDetailDto,
  ) {
    return this.paymentService.updatePaymentDetails(+id, updatePaymentDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentService.update(+id, updatePaymentDto);
  }

  @Delete('remove-payment-detail/:id')
  removePaymentDetail(@Param('id') id: string) {
    return this.paymentService.removePaymentDetail(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentService.remove(+id);
  }
}
