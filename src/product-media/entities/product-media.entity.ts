import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Product } from '../../product/entities/product.entity';
import { OrderLineItem } from '../../order/entities';

import { ProcurementItem } from '../../procurement/entities';

@Entity('product_medias')
export class ProductMedia {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('prod_id-idx')
  @Column({ nullable: true, default: null })
  prod_id?: number | null;

  @Index('order_line_item_id-idx')
  @Column({ nullable: true })
  order_line_item_id?: number | null;

  @Index('procurement_item_id-idx')
  @Column({ nullable: true })
  procurement_item_id?: number | null;

  @Index('media_type-idx')
  @Column({ default: null, nullable: true })
  media_type: string;

  @Index('file_name-idx')
  @Column({ nullable: true })
  file_name: string;

  @Column({ default: 0 })
  is_primary: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Product, (prod) => prod.productMedia, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'prod_id' })
  product: Product;

  @ManyToOne(() => OrderLineItem, (rel) => rel.productMedias, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_line_item_id' })
  orderLineItems: OrderLineItem;

  @ManyToOne(() => ProcurementItem, (prod) => prod.poMedias, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'procurement_item_id' })
  procurementItems: ProcurementItem;
}
