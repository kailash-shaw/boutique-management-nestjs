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
import { PoPaymentService } from './po-payment.service';
import {
  CreatePoPaymentDto,
  PoPaymentDetailDto,
  UpdatePoPaymentDto,
  PoPaymentPaginationDto,
} from './dto/';

@Controller('po-payment')
export class PoPaymentController {
  constructor(private readonly poPaymentService: PoPaymentService) {}

  @Post()
  create(@Body() dto: CreatePoPaymentDto) {
    return this.poPaymentService.create(dto);
  }

  @Get()
  findAll(@Query() dto: PoPaymentPaginationDto) {
    return this.poPaymentService.findAll(dto);
  }

  @Get('balance/:clientId')
  crAndDrCount(@Param('clientId') clientId: number) {
    return this.poPaymentService.crAndDrCount(clientId);
  }

  @Get('detail/:id')
  findPaymentDetails(@Param('id') id: number) {
    return this.poPaymentService.findPaymentDetails(id);
  }

  @Get('procurement-due-amount/:orderId')
  procurementDueAmount(@Param('orderId') orderId: number) {
    return this.poPaymentService.procurementDueAmount(orderId);
  }

  @Get('last-payment-info/:vendorId')
  lastPaymentInfo(@Param('vendorId') vendorId: number) {
    return this.poPaymentService.lastPaymentInfo(vendorId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.poPaymentService.findOne(+id);
  }

  @Patch('detail-update/:id')
  updatePaymentDetails(
    @Param('id') id: string,
    @Body() updatePaymentDto: PoPaymentDetailDto,
  ) {
    return this.poPaymentService.updatePaymentDetails(+id, updatePaymentDto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePoPaymentDto,
  ) {
    return this.poPaymentService.update(+id, updatePaymentDto);
  }

  @Delete('remove-payment-detail/:id')
  removePaymentDetail(@Param('id') id: string) {
    return this.poPaymentService.removePaymentDetail(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.poPaymentService.remove(+id);
  }
}
