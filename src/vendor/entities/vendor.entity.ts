import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
  JoinTable,
} from 'typeorm';
import { VendorTypeRel } from './vendor-type-rel.entity';
import { VendorContact } from './vendor-contact.entiy';
import { VendorCategoryServ } from './vendor-category-serv.entity';

import { PaymentMethodProvider } from '../../payment-method-provider/entities/payment-method-provider.entity';
import { PaymentTerm } from '../../payment-term/entities/payment-term.entity';
import { PoPayment } from '../../po-payment/entities';
import { ProcurementPo } from '../../procurement/entities';
import { Procurement } from '../../procurement/entities';
import { State } from '../../client/entities';

@Entity('vendors')
export class Vendor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  vendor_name: string;

  @Column({ default: 0 })
  gst_type: number;

  @Index('state_id-idx')
  @Column({ nullable: true })
  state_id: number;

  // @Column({ default: 0 })
  // is_gst: number;

  // @Column({ default: 0 })
  // is_gst_split: number;

  @Column({ default: null })
  gst_no: string;

  @Column({ default: null })
  default_payment_terms_id: number;

  // @Column({ default: null })
  // upi_id: string;

  @Column({ default: null, type: 'text' })
  category_service_desc: string;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany((type) => VendorTypeRel, (vendorTypeRel) => vendorTypeRel.vendor)
  vendorTypeRels: VendorTypeRel[];

  @OneToMany((type) => VendorContact, (vendorContact) => vendorContact.vendor)
  vendorContact: VendorContact[];

  @OneToMany(
    (type) => VendorCategoryServ,
    (vendorCategoryServ) => vendorCategoryServ.vendor,
  )
  vendorCategoryServ: VendorCategoryServ[];

  @OneToMany(() => PaymentMethodProvider, (rel) => rel.vendors)
  paymentMethodProviders: PaymentMethodProvider[];

  @OneToMany(() => PoPayment, (rel) => rel.vendors)
  poPayments: PoPayment[];

  @ManyToOne(() => PaymentTerm, (rel) => rel.vendors, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'default_payment_terms_id' })
  paymentTerms: PaymentTerm;

  /***:- get the payment term  -:***/
  @ManyToOne(() => State, (rel) => rel.vendors, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'state_id' })
  state: State;

  @OneToMany(() => ProcurementPo, (rel) => rel.vendors)
  procurementPos: ProcurementPo[];
}
