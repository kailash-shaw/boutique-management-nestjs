import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { PaymentMethodService } from './payment-method.service';
import { PaymentMethodDto } from './dto';

@UseGuards(AuthGuard)
@Controller('payment-method')
export class PaymentMethodController {
  constructor(private readonly paymentMethodService: PaymentMethodService) {}

  @Get('/drop-down')
  dropDownList() {
    return this.paymentMethodService.findAll(1);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.paymentMethodService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.paymentMethodService.findOne(id);
  }

  @Post()
  create(@Body() dto: PaymentMethodDto) {
    return this.paymentMethodService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: PaymentMethodDto) {
    return this.paymentMethodService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentMethodService.remove(+id);
  }
}
