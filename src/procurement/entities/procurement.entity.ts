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
  OneToOne,
} from 'typeorm';

import { ProcurementItem, ProcurementPo } from '../entities';
import { Order } from '../../order/entities';
import { User } from '../../user/user.entity';
import { PaymentDetails } from '../../payment/entities';

@Entity('procurements')
export class Procurement {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('sell_order_id-idx')
  @Column({ nullable: true })
  sell_order_id: number | null;

  @Column({ nullable: true })
  procurement_title: string | null;

  @Column({ type: 'date', default: null })
  procurement_date: Date | null;

  @Column({ nullable: true })
  procurement_type: number | null;

  @Column({ nullable: true })
  procurement_status: number | null;

  @Index('user_id-idx')
  @Column({ nullable: true })
  user_id: number | null;

  /*
  @Index('vendor_id-idx')
  @Column({ nullable: true, default: null })
  vendor_id: number | null;

  @Index('vendor_type_id-idx')
  @Column({ nullable: true })
  vendor_type_id: number | null;

  @Column({ nullable: true })
  payment_terms_id: number | null;

  

  @Column({ nullable: true })
  po_number: string | null;

  @Column({ nullable: true, type: 'text' })
  procurement_desc: string | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  net_procurement_amount: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  due_amount: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  shipping_amount: number | null;

  @Column({ type: 'date', default: null })
  expected_delivery_date: Date | null;

  @Column({ type: 'date', default: null })
  request_date: Date | null;

  @Column({ default: 0 })
  delivery_status: number;

  @Column({ default: 0 })
  payment_status: number;

  @Column({ default: 0 })
  procurement_status: number;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  sgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  igst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  cgst: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  tds: number | null;
*/
  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  /***:- get the payment term  -:***/
  @ManyToOne(() => User, (rel) => rel.procurements, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  users: User;

  @OneToMany(() => ProcurementPo, (rel) => rel.procurements)
  procurementPo: ProcurementPo[];

  @ManyToOne(() => Order, (rel) => rel.procurements, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'sell_order_id' })
  orders: Order;

  /*
  

  

  @OneToOne(() => ProcurementItem, (rel) => rel.procurement)
  procurementItem: ProcurementItem;

  @OneToMany(() => ProcurementSellRel, (rel) => rel.procurements)
  procurementSellRel: ProcurementSellRel[];

  @OneToMany(() => PaymentDetails, (rel) => rel.procurements)
  paymentDetails: PaymentDetails[];
  */
}
