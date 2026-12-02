import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { ShippingProvider } from '../../shipping-provider/entities/shipping-provider.entity';

import { OrderDeliveryEntity } from '../../order-delivery/entities/order-delivery.entity';
import { Order } from '../../order/entities/order.entity';

@Entity('order_shipments')
export class OrderShipmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('line_item_id-idx')
  @Column({ nullable: true })
  order_id: number | null;

  @Index('shipping_provider_id-idx')
  @Column({ nullable: true })
  shipping_provider_id: number | null;

  @Column({ nullable: true })
  delivery_method: string | null;

  @Column({ nullable: true, type: 'date' })
  delivery_date: Date | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  shipping_amount: number | null;

  @Column({ type: 'text', nullable: true })
  shipping_tracking_info: string | null;

  @Column({ type: 'text', nullable: true })
  shipping_note: string | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => ShippingProvider, (rel) => rel.orderShipments, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'shipping_provider_id' })
  shippingProviders: ShippingProvider;

  @OneToMany(() => OrderDeliveryEntity, (rel) => rel.shippingProvider)
  orderDelivery: OrderDeliveryEntity[];

  @ManyToOne(() => Order, (rel) => rel.orderShipments, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_id' })
  orders: Order;
}
