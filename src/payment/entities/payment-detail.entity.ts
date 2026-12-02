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

import { Order } from '../../order/entities/order.entity';
import { Payment } from '../../payment/entities';

// import { Procurement } from '../../procurement/entities';
import { DeductionReason } from '../../deduction-reason/entities/deduction-reason.entity';

@Entity('payment_details')
export class PaymentDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('procurement_id-idx')
  @Column({ nullable: true })
  procurement_id: number | null;

  @Index('deduction_reason_id-idx')
  @Column({ nullable: true })
  deduction_reason_id: number | null;

  @Index('order_id-idx')
  @Column({ nullable: true })
  order_id: number | null;

  @Index('payment_id-idx')
  @Column({ nullable: true })
  payment_id: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  amount: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  absorb_charges: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  tds_charges: number | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Payment, (rel) => rel.paymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_id' })
  payments: Payment;

  @ManyToOne(() => Order, (rel) => rel.paymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_id' })
  orders: Order;

  /*
  @ManyToOne(() => Procurement, (rel) => rel.paymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'procurement_id' })
  procurements: Procurement;
*/
  @ManyToOne(() => DeductionReason, (rel) => rel.paymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'deduction_reason_id' })
  deductionReasons: DeductionReason;
}
