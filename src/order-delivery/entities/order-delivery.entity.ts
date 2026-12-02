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

import { OrderLineItem } from '../../order/entities/order-line-item.entity';
import { OrderShipmentEntity } from '../../order-shipment/entities/order-shipment.entity';

@Entity('order_deliveries')
export class OrderDeliveryEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('line_item_id-idx')
  @Column({ nullable: true })
  line_item_id: number | null;

  @Index('order_shipment_id-idx')
  @Column({ nullable: true })
  order_shipment_id: number | null;

  @Column({ nullable: false })
  quantity: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => OrderLineItem, (cat) => cat.orderLineItems, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'line_item_id' })
  orderDelivery: OrderLineItem;

  @ManyToOne(() => OrderShipmentEntity, (rel) => rel.orderDelivery, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_shipment_id' })
  shippingProvider: OrderShipmentEntity;
}
