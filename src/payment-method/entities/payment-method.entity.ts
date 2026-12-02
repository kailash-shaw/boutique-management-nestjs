import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { PaymentMethodProvider } from '../../payment-method-provider/entities/payment-method-provider.entity';
import { Order } from '../../order/entities/order.entity';

import { Payment } from '../../payment/entities';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  method_name: string;

  // @Column({ nullable: true })
  // account_related: number;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  /***:- relation with payment method provider  -:***/
  @OneToMany(() => PaymentMethodProvider, (rel) => rel.paymentMethod)
  paymentMethodProvider: PaymentMethodProvider[];

  @OneToMany(() => Order, (order) => order.paymentMethod)
  order: Order[];

  @OneToMany(() => Payment, (rel) => rel.paymentMethods)
  payments: Payment[];
}
