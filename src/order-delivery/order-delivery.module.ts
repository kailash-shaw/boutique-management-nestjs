import { Module } from '@nestjs/common';
import { OrderDeliveryService } from './order-delivery.service';
import { OrderDeliveryController } from './order-delivery.controller';
import { OrderDeliveryEntity } from './entities/order-delivery.entity';
import { OrderLineItem } from '../order/entities';
import { OrderModule } from '../order/order.module';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [OrderModule, TypeOrmModule.forFeature([OrderDeliveryEntity, OrderLineItem])],
  controllers: [OrderDeliveryController],
  providers: [OrderDeliveryService],
})
export class OrderDeliveryModule {}
