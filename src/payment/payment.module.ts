import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
// import { VendorPaymentService } from './vendor-payment.service';
import { PaymentController } from './payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment, PaymentDetails } from './entities';
import { Order } from '../order/entities';
import { Client } from '../client/entities';
import { Procurement } from '../procurement/entities';

import { Vendor } from '../vendor/entities';

// import { VendorPaymentController } from './vendor-payment.controller';
import { helper } from '../common/helpers';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Payment,
      PaymentDetails,
      Order,
      Client,
      Procurement,
      Vendor,
    ]),
  ],

  controllers: [PaymentController],
  providers: [PaymentService, helper],
  exports: [PaymentService],
})
export class PaymentModule {}
