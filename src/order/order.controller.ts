import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { OrderService } from './order.service';
import {
  OrderDto,
  CreateOrderDto,
  UpdateOrderDto,
  OrderPaginationDto,
  OrderSummeryDto,
} from './dto';

@UseGuards(AuthGuard)
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  findAll(@Query() orderPaginationDto: OrderPaginationDto) {
    return this.orderService.findAll(orderPaginationDto);
  }

  @Get('sell-summary')
  sellListSummary(@Query() param: OrderSummeryDto) {
    return this.orderService.sellListSummary(param);
  }

  @Get('sell-summary-graph')
  getSalesDataByMonthGraph(@Query() param: OrderSummeryDto) {
    return this.orderService.getSalesDataByMonthGraph(param);
  }

  @Get('sell-summery-report')
  totalSumReport(@Query() param: OrderSummeryDto) {
    return this.orderService.totalSumReport(param);
  }

  @Get('gst-report')
  gstReportPaidReport(@Query() param: OrderSummeryDto) {
    return this.orderService.gstReportPaidReport(param);
  }

  @Get('gst-report-summery')
  gstReportPaidSummery(@Query() param: OrderSummeryDto) {
    return this.orderService.gstReportPaidSummery(param);
  }

  @Get('partial-gst-report')
  partialGstReport(@Query() param: OrderSummeryDto) {
    return this.orderService.partialGstReport(param);
  }

  @Get('partial-gst-report-summary')
  partialGstReportSummary(@Query() param: OrderSummeryDto) {
    return this.orderService.partialGstReportSummary(param);
  }

  @Get('tds-report')
  tdsReportClientWise(@Query() param: OrderSummeryDto) {
    return this.orderService.tdsReportClientWise(param);
  }

  @Get('profit-cost-report')
  generateProfitAndCostReport(@Query() param: OrderSummeryDto) {
    return this.orderService.generateProfitAndCostReport(param);
  }

  @Get('salesman-report')
  salesmanReport(@Query() param: OrderSummeryDto) {
    return this.orderService.salesmanReport(param);
  }

  @Get('product-report')
  productReport(@Query() param: OrderSummeryDto) {
    return this.orderService.productReport(param);
  }

  @Get('customer-report')
  customerReport(@Query() param: OrderSummeryDto) {
    return this.orderService.customerReport(param);
  }

  @Get('customer-payment-report')
  customerPaymentReport(@Query() param: OrderSummeryDto) {
    return this.orderService.customerPaymentReport(param);
  }

  @Get('ac-year-list')
  acYearList() {
    return this.orderService.acYearList();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.orderService.findOne(id);
  }

  @Get('payment-due/:client')
  findOrdersWithDuePayment(@Param('client') client: number) {
    return this.orderService.findOrdersWithDuePayment(client);
  }

  @Get('total-payment-due/:client')
  totalDueAmount(@Param('client') client: number) {
    return this.orderService.totalDueAmount(client);
  }

  @Get('total-payment-paid/:client')
  totalPaidAmountByClient(@Param('client') client: number) {
    return this.orderService.totalPaidAmountByClient(client);
  }

  @Get('total-order-paid-amount/:client')
  totalOrderPaidAmount(@Param('client') client: number) {
    return this.orderService.totalOrderPaidAmount(client);
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateOrderDto) {
    return this.orderService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    console.log(id);
    return this.orderService.removeOrderItems(id);
  }
}
