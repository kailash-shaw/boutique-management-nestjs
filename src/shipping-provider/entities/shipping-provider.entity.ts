import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Order } from '../../order/entities/order.entity';
import { OrderDeliveryEntity } from '../../order-delivery/entities/order-delivery.entity';
import { OrderShipmentEntity } from '../../order-shipment/entities/order-shipment.entity';

@Entity('shipping_providers')
export class ShippingProvider {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('shipping_comp_name-idx')
  @Column()
  shipping_comp_name: string;

  @Column({ nullable: true })
  ph_no: string;

  @Column({ default: 1 })
  status: number;

  @OneToMany(() => Order, (order) => order.shippingProvider)
  order: Order[];

  @OneToMany(() => OrderDeliveryEntity, (rel) => rel.shippingProvider)
  orderDelivery: OrderDeliveryEntity[];

  @OneToMany(() => OrderShipmentEntity, (rel) => rel.shippingProviders)
  orderShipments: OrderShipmentEntity[];
}
