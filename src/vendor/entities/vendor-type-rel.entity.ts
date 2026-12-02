import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Vendor } from './vendor.entity';
import { VendorType } from '../../vendor-type/entities/vendor-type.entity';

@Entity('vendor_type_rels')
export class VendorTypeRel {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('vendor_id-idx')
  @Column({ default: null, nullable: true })
  vendor_id: number;

  @Index('vendor_type_id-idx')
  @Column({ default: null, nullable: true })
  vendor_type_id: number;

  @Index('status-idx')
  @Column({ default: 1 })
  is_primary: number;

  @ManyToOne((type) => Vendor, (vendor) => vendor.vendorTypeRels, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @ManyToOne((type) => VendorType, (vendorType) => vendorType.vendorType, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_type_id' })
  vendorType: VendorType;
}
