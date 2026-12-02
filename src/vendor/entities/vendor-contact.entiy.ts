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
import { Vendor } from './vendor.entity';

@Entity('vendor_contacts')
export class VendorContact {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('vendor_id-idx')
  @Column({ default: null, nullable: true })
  vendor_id: number;

  @Column({ default: null })
  contact_fname: string;

  @Column({ default: null })
  contact_lname: string;

  @Column({ default: null })
  contact_address: string;

  @Column({ default: null })
  contact_primary_ph_no: string;

  @Column({ default: null })
  contact_addl_ph_no: string;

  @Column({ default: null })
  contact_email: string;

  @Column({ default: null })
  whatsapp_no: string;

  @ManyToOne((type) => Vendor, (vendor) => vendor.vendorContact, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;
}
