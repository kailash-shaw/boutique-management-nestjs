import { Module } from '@nestjs/common';
import { PoPaymentService } from './po-payment.service';
import { PoPaymentController } from './po-payment.controller';
import { PoPayment, PoPaymentDetails } from './entities';
import { ProcurementPo } from '../procurement/entities';
import { Vendor } from '../vendor/entities';
import { helper } from '../common/helpers';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PoPayment,
      PoPaymentDetails,
      ProcurementPo,
      Vendor,
    ]),
  ],
  controllers: [PoPaymentController],
  providers: [PoPaymentService, helper],
})
export class PoPaymentModule {}
