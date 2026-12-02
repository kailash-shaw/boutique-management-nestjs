import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';
import { OrderLineItem } from './entities/order-line-item.entity';
import { Client } from '../client/entities';
import { ClientModule } from '../client/client.module';
import { ProductModule } from '../product/product.module';
import { helper } from '../common/helpers';
import { ProductMediaModule } from '../product-media/product-media.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    OrderModule,
    ClientModule,
    ProductModule,
    PaymentModule,
    ProductMediaModule,
    TypeOrmModule.forFeature([Order, OrderLineItem, Client]),
  ],
  controllers: [OrderController],
  providers: [OrderService, helper],
  exports: [OrderService],
})
export class OrderModule {}
