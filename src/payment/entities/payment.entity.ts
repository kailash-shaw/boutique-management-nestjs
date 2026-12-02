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

import { PaymentDetails } from '../../payment/entities';
import { DeductionReason } from '../../deduction-reason/entities/deduction-reason.entity';
import { Vendor } from '../../vendor/entities';
import { Client } from '../../client/entities';
import { PaymentMethod } from '../../payment-method/entities/payment-method.entity';
import { PaymentMethodProvider } from '../../payment-method-provider/entities/payment-method-provider.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('client_id-idx')
  @Column({ nullable: true })
  client_id: number | null;

  @Index('vendor_id-idx')
  @Column({ nullable: true, default: null })
  vendor_id: number | null;

  @Index('vendor_payment_method_id-idx')
  @Column({ nullable: true })
  vendor_payment_method_id: number | null;

  @Index('vendor_payment_method_account_id-idx')
  @Column({ nullable: true })
  vendor_payment_method_account_id: number | null;

  @Column({ nullable: true })
  payment_method_id: number | null;

  @Column({ nullable: true })
  payment_method_account_id: number | null;

  @Index('deduction_reason_id-idx')
  @Column({ nullable: true })
  deduction_reason_id: number | null;

  @Column({ nullable: true })
  other_reason: string | null;

  @Column({ nullable: true })
  invoice_id: string | null;

  @Column({ nullable: true })
  bill_number: string | null;

  @Column({ nullable: true })
  money_receipt_no: string | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  amount: number | null;

  @Column({ default: 0, type: 'decimal', precision: 10, scale: 2 })
  previous_amount?: number;

  @Column({ default: 0, type: 'decimal', precision: 10, scale: 2 })
  current_amount?: number;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  adv_amount: number | null;
  @Column({ nullable: true })
  adv_tt: string | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  deducted_amount: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  tds_charges: number | null;

  @Column({ nullable: true, type: 'date' })
  payment_date: Date | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ type: 'text', nullable: true })
  payment_type: string | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => PaymentMethod, (rel) => rel.payments, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethods: PaymentMethod;

  @ManyToOne(() => PaymentMethodProvider, (rel) => rel.payments, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'payment_method_account_id' })
  paymentMethodProviders: PaymentMethodProvider;

  @ManyToOne(() => Client, (rel) => rel.payment, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  // @ManyToOne(() => Vendor, (rel) => rel.payments, {
  //   nullable: true,
  //   eager: false,
  //   onDelete: 'SET NULL',
  // })
  // @JoinColumn({ name: 'vendor_id' })
  // vendor: Vendor;

  @ManyToOne(() => DeductionReason, (rel) => rel.payments, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'deduction_reason_id' })
  deductionReasons: DeductionReason;

  @OneToMany(() => PaymentDetails, (rel) => rel.payments)
  paymentDetails: PaymentDetails[];
}
