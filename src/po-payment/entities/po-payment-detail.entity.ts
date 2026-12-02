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
import { PoPayment } from '../../po-payment/entities';

import { ProcurementPo } from '../../procurement/entities';
import { DeductionReason } from '../../deduction-reason/entities/deduction-reason.entity';

@Entity('po_payment_details')
export class PoPaymentDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('procurement_po_id-idx')
  @Column({ nullable: true })
  procurement_po_id: number | null;

  @Index('deduction_reason_id-idx')
  @Column({ nullable: true })
  deduction_reason_id: number | null;

  @Index('po_payment_id-idx')
  @Column({ nullable: true })
  po_payment_id: number | null;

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

  @ManyToOne(() => PoPayment, (rel) => rel.poPaymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'po_payment_id' })
  poPayments: PoPayment;

  @ManyToOne(() => ProcurementPo, (rel) => rel.poPaymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'procurement_po_id' })
  procurementPos: ProcurementPo;

  @ManyToOne(() => DeductionReason, (rel) => rel.paymentDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'deduction_reason_id' })
  deductionReasons: DeductionReason;
}
