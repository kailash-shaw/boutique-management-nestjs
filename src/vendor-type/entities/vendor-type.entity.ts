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
import { VendorTypeRel } from '../../vendor/entities/vendor-type-rel.entity';
import { ProcurementItemVendorTypeRel, ProcurementPoVendorTypeRel, ProcurementItem } from '../../procurement/entities';

@Entity('vendor_types')
export class VendorType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type_name: string;

  @Column()
  seq_no: number;

  @Column({ default: 1 })
  type: number;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  gst_percentage1: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 13, scale: 2 })
  gst_percentage2: number | null;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  @OneToOne(
    (type) => VendorTypeRel,
    (vendorTypeRel) => vendorTypeRel.vendorType,
  )
  vendorType: VendorType;
  
  @OneToMany(() => ProcurementItemVendorTypeRel, (rel) => rel.vendorTypes)
  procurementItemVendorTypeRels: ProcurementItemVendorTypeRel[];

  @OneToMany(() => ProcurementPoVendorTypeRel, (rel) => rel.vendorTypes)
  procurementPoVendorTypeRel: ProcurementPoVendorTypeRel[];

  @OneToMany(() => ProcurementItem, (rel) => rel.vendorTypes)
  procurementItem: ProcurementItem[];
  
}
