import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

import { Payment, PaymentDetails } from '../../payment/entities';

@Entity('deduction_reasons')
export class DeductionReason {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reason_title: string;

  @Column({ default: 1 })
  status: number;

  @OneToMany(() => Payment, (rel) => rel.deductionReasons)
  payments: Payment[];
  @OneToMany(() => PaymentDetails, (rel) => rel.deductionReasons)
  paymentDetails: PaymentDetails[];
}
