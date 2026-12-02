import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
  JoinTable,
  Decimal128,
} from 'typeorm';

import { Client } from '../../client/entities/client.entity';
import { PaymentMethod } from '../../payment-method/entities/payment-method.entity';
import { PaymentTerm } from '../../payment-term/entities/payment-term.entity';
import { ShippingProvider } from '../../shipping-provider/entities/shipping-provider.entity';
import { OrderLineItem } from './order-line-item.entity';
import { User } from '../../user/user.entity';
import { OrderShipmentEntity } from '../../order-shipment/entities/order-shipment.entity';

import { PaymentDetails } from '../../payment/entities';
import { Procurement } from '../../procurement/entities';
import { Cancellation } from '../../cancellation/entities';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('order-number-idx')
  @Column({ default: null })
  order_no: string;

  @Index('invoice_no-idx')
  @Column({ default: null })
  invoice_no: string;

  @Index('order-date-idx')
  @Column({ type: 'date', default: null })
  order_date: Date;

  @Column({ default: null })
  client_id: number;

  @Column({ default: null })
  country: string;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  net_order_amount: number | null;

  @Column({ default: 0, type: 'decimal', precision: 13, scale: 2 })
  due_amount?: number;

  @Column({ default: null })
  payment_method_id: number;

  @Column({ default: null })
  payment_term_id: number;

  @Column({ type: 'text', default: null })
  order_instruction: string;

  @Column({ default: 0 })
  is_delivered: number;

  @Column({ default: null })
  delivery_method: string;

  @Index('order-delivery-idx')
  @Column({ type: 'date', default: null })
  ordered_delivery_date: Date;

  @Column({ default: null })
  shipping_provider_id: number;

  @Column({ default: null, type: 'text' })
  shipping_tracking_info: string;

  @Column({ default: null, type: 'text' })
  shipping_note: string;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  shipping_amount: number | null;

  @Index('shipping-date-idx')
  @Column({ type: 'date', default: null })
  shipping_date: Date;

  @Column({ default: null })
  requires_gst: number;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  sgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  cgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  igst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  tds: number | null;

  @Index('shopify-order-idx')
  @Column({ default: null })
  shopify_order_id: string;

  @Column({ default: null })
  order_ref_no: string;

  @Column({ default: null })
  sales_man_id: number;

  @Column({ default: null })
  order_type: number;

  @Column({ default: 0 })
  is_paid: number;

  @Column({ default: 0 })
  pickup_store: number;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne((type) => Client, (client) => client.order, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne((type) => PaymentMethod, (paymentMethod) => paymentMethod.order, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  @ManyToOne((type) => PaymentTerm, (paymentTerm) => paymentTerm.order, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_term_id' })
  paymentTerm: PaymentTerm;

  @ManyToOne(
    (type) => ShippingProvider,
    (shippingProvider) => shippingProvider.order,
    {
      nullable: true,
      onDelete: 'SET NULL',
    },
  )
  @JoinColumn({ name: 'shipping_provider_id' })
  shippingProvider: ShippingProvider;

  @OneToMany(() => OrderLineItem, (orderLineItem) => orderLineItem.order)
  orderLineItem: OrderLineItem[];

  @OneToMany(() => PaymentDetails, (rel) => rel.orders)
  paymentDetails: PaymentDetails[];

  @OneToMany(() => OrderShipmentEntity, (orderLineItem) => orderLineItem.orders)
  orderShipments: OrderShipmentEntity[];

  @OneToMany(() => Procurement, (rel) => rel.orders)
  procurements: Procurement[];

  @OneToMany(() => Cancellation, (rel) => rel.orders)
  cancellations: Cancellation[];

  @ManyToOne((type) => User, (user) => user.order, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'sales_man_id' })
  user: User;
}
