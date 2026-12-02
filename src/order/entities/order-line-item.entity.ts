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
import { Order } from './order.entity';
import { Product } from '../../product/entities/product.entity';
import { OrderDeliveryEntity } from '../../order-delivery/entities/order-delivery.entity';
import { CancellationDetails } from '../../cancellation/entities';
import {
  // ProcurementSellRel,
  ProcurementPo,
  ProcurementItem,
} from '../../procurement/entities';

import { ProductMedia } from '../../product-media/entities/product-media.entity';

@Entity('order_line_items')
export class OrderLineItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: null })
  order_id: number;

  @Index('product_id-idx')
  @Column({ nullable: true, default: null })
  prod_id: number;

  @Column({ default: null })
  line_item_sku: string;

  @Column({ default: null })
  line_item_title: string;

  @Column({ default: null, type: 'text' })
  line_item_description: string;

  @Column({ default: null })
  quantity: number;

  @Column({ default: 0 })
  delivery_quantity: number;

  @Column({ default: 0 })
  return_quantity: number;

  @Column({ default: 0 })
  replacement_quantity: number;

  @Column({ default: 0 })
  cancel_quantity: number;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  cgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  sgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  igst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  cgst_percentage: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  sgst_percentage: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  igst_percentage: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  line_item_unit_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  line_item_cost_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  gross_sale_price: number | null;

  @Column({ default: null, type: 'text' })
  line_item_order_desc: string;

  @Index('shopify-order-idx')
  @Column({ default: null })
  shopify_order_id: string;

  @Index('delivery-status-idx')
  @Column({ default: 0 })
  delivery_status: number;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne((type) => Order, (order) => order.orderLineItem, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @ManyToOne((type) => Product, (product) => product.orderLineItem, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'prod_id' })
  product: Product;

  @OneToMany(() => OrderDeliveryEntity, (rel) => rel.orderDelivery)
  orderLineItems: OrderDeliveryEntity[];

  @OneToMany(() => CancellationDetails, (rel) => rel.orderLineItem)
  cancellationDetails: CancellationDetails[];

  // @OneToMany(() => ProcurementSellRel, (rel) => rel.orderLineItem)
  // procurementSellRels: ProcurementSellRel[];

  @OneToMany(() => ProcurementPo, (rel) => rel.orderLineItems)
  procurementPo: ProcurementPo[];

  @OneToMany(() => ProductMedia, (rel) => rel.orderLineItems)
  productMedias: ProductMedia[];
}
