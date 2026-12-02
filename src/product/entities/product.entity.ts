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
  ManyToMany,
} from 'typeorm';

import { Category } from '../../category/entities/category.entity';
import { ProductMedia } from '../../product-media/entities/product-media.entity';
import { OrderLineItem } from '../../order/entities/order-line-item.entity';
import { ProductCollection } from '../../collection/entities';
import { GstClass } from '../../gst-class/entities/gst-class.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('cat_id-idx')
  @Column({ nullable: true })
  cat_id: number | null;

  @Index('gst_class_id-idx')
  @Column({ nullable: true })
  gst_class_id: number | null;

  @Column({ nullable: false })
  p_title: string;

  @Column({ nullable: true, type: 'text' })
  p_desc: string | null;

  @Column({ nullable: true })
  sku: string | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  sale_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  cost_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  unit_inr_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  unit_usd_price: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  wholesale_price: number | null;

  @Column({ nullable: true })
  brand: string | null;

  @Column({ nullable: true })
  uom_weight: string | null;

  @Column({ nullable: true })
  weight: string | null;

  @Column({ nullable: true })
  uom_length: string | null;

  @Column({ nullable: true })
  height: string | null;

  @Column({ nullable: true })
  shopify_line_item_id: string | null;

  @Column({ nullable: true })
  shopify_sku: string | null;

  @Index('tot_order-idx')
  @Column({ nullable: true })
  total_order: number | null;

  @Column({ type: 'date', default: null })
  last_order_date: Date | null;

  @Column({ default: 0 })
  is_include_gst: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Category, (cat) => cat.products, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'cat_id' })
  category: Category;

  @ManyToOne(() => GstClass, (rel) => rel.products, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'gst_class_id' })
  gstClass: GstClass;

  @OneToMany(() => ProductMedia, (productMedia) => productMedia.product)
  productMedia: ProductMedia[];

  @OneToMany(() => OrderLineItem, (orderLineItem) => orderLineItem.product)
  orderLineItem: OrderLineItem[];

  @OneToMany(() => ProductCollection, (rel) => rel.products)
  productCollections: ProductCollection[];
}
