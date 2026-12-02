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
} from 'typeorm';

import {
  Procurement,
  ProcurementItem,
  ProcurementPoVendorTypeRel,
} from '../entities';
import { OrderLineItem } from '../../order/entities';
// import { VendorType } from '../../vendor-type/entities/vendor-type.entity';
import { Vendor } from '../../vendor/entities';
import { PoPaymentDetails } from '../../po-payment/entities';
import { PaymentTerm } from '../../payment-term/entities/payment-term.entity';

@Entity('procurement_pos')
export class ProcurementPo {
  @PrimaryGeneratedColumn()
  id: number;

  // @Column({ nullable: true })
  // fullfillment_item_id?: number | null;

  @Index('procurement_id-idx')
  @Column({ nullable: true })
  procurement_id?: number | null;

  @Column({ nullable: true })
  po_number: string | null;

  @Index('order_line_item_id-idx')
  @Column({ nullable: true })
  order_line_item_id?: number | null;

  @Column({ default: null })
  item_name: string;

  @Column({ nullable: true, type: 'date' })
  po_date: Date | null;

  @Column({ type: 'date', nullable: true })
  expected_delivery_date: Date | null;

  @Index('vendor_id-idx')
  @Column({ nullable: true, default: null })
  vendor_id: number | null;

  /*
  @Index('vendor_type_id-idx')
  @Column({ nullable: true })
  vendor_type_id: number | null;
  */

  @Column({ nullable: true, default: 0 })
  po_status: number;

  @Index('procurement_status-idx')
  @Column({ nullable: true, default: 0 })
  payment_status?: number;

  @Index('delivery_status-idx')
  @Column({ nullable: true, default: 0 })
  delivery_status?: number;

  @Index('gst_type-idx')
  @Column({ nullable: true })
  gst_type?: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  sgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  cgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  igst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  shipping_amount: number | null;

  @Column({ default: null, type: 'text' })
  shipping_note: string;

  @Column({ default: null, type: 'text' })
  shipping_tracking_info: string;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  gross_procurement_amount: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  due_amount: number | null;

  @Column({ nullable: true })
  payment_terms_id: number | null;

  // @Column({ nullable: true })
  // uom: string | null;

  // @Column({ nullable: true })
  // qty: number | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Procurement, (rel) => rel.procurementPo, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'procurement_id' })
  procurements: Procurement;

  @ManyToOne(() => OrderLineItem, (rel) => rel.procurementPo, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_line_item_id' })
  orderLineItems: OrderLineItem;

  /*
  @ManyToOne(() => VendorType, (rel) => rel.procurementPos, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_type_id' })
  vendorTypes: VendorType;
*/

  @ManyToOne(() => Vendor, (rel) => rel.procurementPos, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendors: Vendor;

  @ManyToOne(() => PaymentTerm, (rel) => rel.procurementPos, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_terms_id' })
  paymentTerms: PaymentTerm;

  @OneToMany(() => ProcurementItem, (rel) => rel.procurementPos)
  procurementItem: ProcurementItem[];

  @OneToMany(() => PoPaymentDetails, (rel) => rel.procurementPos)
  poPaymentDetails: PoPaymentDetails[];

  @OneToMany(() => ProcurementPoVendorTypeRel, (rel) => rel.procurementPo)
  procurementPoVendorTypeRel: ProcurementPoVendorTypeRel[];
}
