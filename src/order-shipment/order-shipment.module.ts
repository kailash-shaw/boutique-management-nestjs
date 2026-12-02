import { Module } from '@nestjs/common';
import { OrderShipmentService } from './order-shipment.service';
import { OrderShipmentController } from './order-shipment.controller';
import { OrderShipmentEntity } from './entities/order-shipment.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderModule } from '../order/order.module';
import { OrderDeliveryEntity } from '../order-delivery/entities/order-delivery.entity';
import { OrderLineItem } from '../order/entities';

@Module({
  imports: [
    OrderModule,
    TypeOrmModule.forFeature([OrderDeliveryEntity, OrderShipmentEntity, OrderLineItem]),
  ],
  controllers: [OrderShipmentController],
  providers: [OrderShipmentService],
  exports:[OrderShipmentService],
})
export class OrderShipmentModule {}
