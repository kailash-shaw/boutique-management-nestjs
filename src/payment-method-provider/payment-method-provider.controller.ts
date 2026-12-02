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
import { PaymentMethodProviderService } from './payment-method-provider.service';
import {
  CreatePaymentMethodProviderDto,
  UpdatePaymentMethodProviderDto,
  PaymentMethodProviderPaginationDto,
} from './dto';
import { AuthGuard } from 'src/auth/auth.guard';
@UseGuards(AuthGuard)
@Controller('payment-method-provider')
export class PaymentMethodProviderController {
  constructor(
    private readonly paymentMethodProviderService: PaymentMethodProviderService,
  ) {}

  @Post()
  create(
    @Body() createPaymentMethodProviderDto: CreatePaymentMethodProviderDto,
  ) {
    return this.paymentMethodProviderService.create(
      createPaymentMethodProviderDto,
    );
  }

  @Get()
  findAll(
    @Query()
    paymentMethodProviderPaginationDto: PaymentMethodProviderPaginationDto,
  ) {
    return this.paymentMethodProviderService.findAll(
      paymentMethodProviderPaginationDto,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentMethodProviderService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePaymentMethodProviderDto: UpdatePaymentMethodProviderDto,
  ) {
    return this.paymentMethodProviderService.update(
      +id,
      updatePaymentMethodProviderDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.paymentMethodProviderService.remove(+id);
  }
}
