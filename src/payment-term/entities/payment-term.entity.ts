import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Client } from '../../client/entities';
import { Order } from '../../order/entities/order.entity';

import { Vendor } from '../../vendor/entities/vendor.entity';
import { ProcurementPo } from '../../procurement/entities';

@Entity('payment_terms')
export class PaymentTerm {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  term_name: string;

  @Column({ default: null })
  term_for: string;

  @Column({ default: null })
  days: string;

  @Column({ nullable: true })
  status: number;

  @OneToMany(() => Client, (clientType) => clientType.paymentTerm)
  clientContact: Client[];

  @OneToMany(() => Order, (order) => order.paymentTerm)
  order: Order[];

  @OneToMany(() => Vendor, (order) => order.paymentTerms)
  vendors: Vendor[];

  @OneToMany(() => ProcurementPo, (rel) => rel.paymentTerms)
  procurementPos: ProcurementPo[];
}
