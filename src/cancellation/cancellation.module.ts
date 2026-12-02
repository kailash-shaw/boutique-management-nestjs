import { Module } from '@nestjs/common';
import { CancellationService } from './cancellation.service';
import { CancellationController } from './cancellation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cancellation, CancellationDetails } from './entities';
import { OrderModule } from '../order/order.module';
import { OrderShipmentModule } from '../order-shipment/order-shipment.module';
import { Order } from '../order/entities';
import { OrderLineItem } from '../order/entities';
import { OrderDeliveryEntity } from '../order-delivery/entities/order-delivery.entity';
import { helper } from '../common/helpers';
@Module({
  imports: [
    OrderModule,
    OrderShipmentModule,
    TypeOrmModule.forFeature([Cancellation, CancellationDetails, Order, OrderLineItem, OrderDeliveryEntity]),
  ],
  controllers: [CancellationController],
  providers: [CancellationService, helper],
})
export class CancellationModule {}
