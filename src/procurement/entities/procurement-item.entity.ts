import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';

import {
  ProcurementPo,
  ProcurementItemVendorTypeRel,
  ProcurementFullfillmentItem,
} from '../entities';
import { ProductMedia } from '../../product-media/entities/product-media.entity';
import { VendorType } from '../../vendor-type/entities/vendor-type.entity';

@Entity('procurement_items')
export class ProcurementItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('procurement_id-idx')
  @Column({ nullable: true })
  po_id?: number | null;

  @Column({ nullable: true })
  item_sku: string | null;

  @Column({ nullable: true })
  item_title: string | null;

  @Column({ nullable: true, type: 'text' })
  item_desc: string | null;

  @Column({ type: 'date', default: null })
  fulfillment_request_date: Date | null;

  @Column({ nullable: true, type: 'date' })
  expected_fulfillment_date: Date | null;

  @Column({ nullable: true })
  uom: string | null;

  @Column({ nullable: true })
  qty: number | null;

  @Column({ nullable: true })
  due_qty: number | null;

  @Index('vendor_type_id-idx')
  @Column({ nullable: true, default: null })
  vendor_type_id: number;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  item_unit_price: number | null;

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

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  gross_purchase_price: number | null;

  @Column({ default: 0 })
  fulfillment_status: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => ProcurementPo, (rel) => rel.procurementItem, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'po_id' })
  procurementPos: ProcurementPo;

  @ManyToOne(() => VendorType, (rel) => rel.procurementItem, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_type_id' })
  vendorTypes: VendorType;

  @OneToMany(() => ProcurementItemVendorTypeRel, (rel) => rel.procurementItem)
  procurementItemVendorTypeRel: ProcurementItemVendorTypeRel[];

  @OneToMany(() => ProcurementFullfillmentItem, (rel) => rel.procurementItem)
  procurementFullfillmentItems: ProcurementFullfillmentItem[];

  @OneToMany(() => ProductMedia, (rel) => rel.procurementItems)
  poMedias: ProductMedia[];

}
