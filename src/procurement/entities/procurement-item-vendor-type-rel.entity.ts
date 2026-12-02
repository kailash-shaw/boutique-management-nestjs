import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProcurementItem } from '../entities';
import { VendorType } from '../../vendor-type/entities/vendor-type.entity';
@Entity('procurment_item_vendor_type_rels')
export class ProcurementItemVendorTypeRel {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('procurement_item_id-idx')
  @Column({ nullable: true, default: null })
  procurement_item_id: number;

  @Index('vendor_type_id-idx')
  @Column({ nullable: true, default: null })
  vendor_type_id: number;

  @Column({ default: 0 })
  fulfillment_status: number;

  @ManyToOne(() => ProcurementItem, (rel) => rel.procurementItemVendorTypeRel, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'procurement_item_id' })
  procurementItem: ProcurementItem;

  @ManyToOne(() => VendorType, (rel) => rel.procurementItemVendorTypeRels, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_type_id' })
  vendorTypes: VendorType;
}
