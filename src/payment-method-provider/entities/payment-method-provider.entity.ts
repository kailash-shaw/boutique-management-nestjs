import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';

import { PaymentMethod } from '../../payment-method/entities/payment-method.entity';
import { Client } from '../../client/entities';
import { Vendor } from '../../vendor/entities/vendor.entity';

import { Payment } from '../../payment/entities';
import { AccountType } from '../../common/enum';

@Entity('payment_method_providers')
export class PaymentMethodProvider {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('payment_method_id-idx')
  @Column({ nullable: true })
  payment_method_id: number | null;

  @Index('vendor_id-idx')
  @Column({ nullable: true, default: null })
  vendor_id: number | null;

  @Index('client_id-idx')
  @Column({ nullable: true })
  client_id: number | null;

  @Column({ nullable: true })
  account_name?: string | null;

  @Column({ nullable: true })
  account_no?: string | null;

  @Column({ nullable: true })
  swift_code?: string | null;

  @Column({ nullable: true })
  ifsc_code?: string | null;

  @Column({ nullable: true })
  bank_name?: string | null;

  @Column({ nullable: true })
  branch_name?: string | null;

  @Column({ nullable: true })
  address?: string | null;

  @Column({ nullable: true })
  city?: string | null;

  @Column({ nullable: true })
  state?: string | null;

  @Column({ nullable: true })
  zipcode?: string | null;

  @Column({ nullable: true })
  country?: string | null;

  @Column({ nullable: true })
  contact_person_name?: string | null;

  @Column({ nullable: true })
  phone_primary?: string | null;

  @Column({ nullable: true })
  phone_addl?: string | null;

  @Column({ nullable: true })
  email?: string | null;

  @Column({
    type: 'enum',
    enum: AccountType,
    default: AccountType.Client,
  })
  account_type: AccountType;
  
  @Column({ nullable: true })
  alias_name?: string | null;

  @Column({ default: 1 })
  status: number;

  /***:- relation with payment method  -:***/
  @ManyToOne(
    () => PaymentMethod,
    (category) => category.paymentMethodProvider,
    {
      nullable: true,
      eager: false,
      onDelete: 'SET NULL',
    },
  )
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod: PaymentMethod;

  /***:- relation with payment method  -:***/
  @ManyToOne(() => Client, (rel) => rel.paymentMethodProviders, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_id' })
  clients: Client;
  /***:- relation with payment method  -:***/
  @ManyToOne(() => Vendor, (rel) => rel.paymentMethodProviders, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendors: Vendor;

  @OneToMany(() => Payment, (rel) => rel.paymentMethodProviders)
  payments: Payment[];
}
