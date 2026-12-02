import { Module } from '@nestjs/common';
import { ProcurementService } from './procurement.service';
import { ProcurementController } from './procurement.controller';
import { ProductMediaModule } from '../product-media/product-media.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Procurement,
  ProcurementPo,
  ProcurementItem,
  ProcurementPoVendorTypeRel,
  ProcurementItemVendorTypeRel,
  ProcurementFullfillmentItem,
  // ProcurementSellRel,
} from './entities';

import { helper } from '../common/helpers';

@Module({
  imports: [
    ProductMediaModule,
    TypeOrmModule.forFeature([
      Procurement,
      ProcurementPo,
      ProcurementItem,
      ProcurementPoVendorTypeRel,
      ProcurementItemVendorTypeRel,
      ProcurementFullfillmentItem,

      //ProcurementSellRel,
    ]),
  ],
  controllers: [ProcurementController],
  providers: [ProcurementService, helper],
  exports: [],
})
export class ProcurementModule {}
