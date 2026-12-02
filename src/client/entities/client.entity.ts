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

import { ClientContact } from '../entities';
import { ClientType } from '../../client-type/entities/client-type.entity';
import { PaymentTerm } from '../../payment-term/entities/payment-term.entity';
import { Order } from '../../order/entities/order.entity';

import { PaymentMethodProvider } from '../../payment-method-provider/entities/payment-method-provider.entity';
import { Payment } from '../../payment/entities';
import { State } from '../entities';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('ctype_id-idx')
  @Column({ nullable: true })
  ctype_id: number | null;

  @Index('default_payment_terms_id-idx')
  @Column({ nullable: true })
  default_payment_terms_id: number | null;

  @Column({ nullable: false })
  client_name: string;

  @Column({ nullable: true })
  country: string | null;

  @Index('state_id-idx')
  @Column({ nullable: true })
  state_id: number | null;

  @Column({ nullable: true })
  gst_no: string | null;

  @Column({ nullable: true })
  pan_no: string | null;

  @Column({ nullable: true })
  address: string | null;

  @Column({ type: 'date', default: null })
  reg_date: Date | null;

  @Index('tot_order-idx')
  @Column({ nullable: true })
  total_order: number | null;

  @Column({ type: 'date', default: null })
  last_order_date: Date | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  /***:- get the client type  -:***/
  @ManyToOne(() => ClientType, (clientType) => clientType.client, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'ctype_id' })
  clientType: ClientType;

  /***:- get the payment term  -:***/
  @ManyToOne(() => PaymentTerm, (paymentTerm) => paymentTerm.clientContact, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'default_payment_terms_id' })
  paymentTerm: PaymentTerm;

  /***:- get the payment term  -:***/
  @ManyToOne(() => State, (rel) => rel.clients, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'state_id' })
  state: State;

  /***:- get the all client contacts  -:***/
  @OneToMany(() => ClientContact, (clientType) => clientType.client)
  clientContact: ClientContact[];

  @OneToMany(() => Order, (order) => order.client)
  order: Order[];

  @OneToMany(() => PaymentMethodProvider, (rel) => rel.clients)
  paymentMethodProviders: PaymentMethodProvider[];

  @OneToMany(() => Payment, (rel) => rel.client)
  payment: Payment[];
}
