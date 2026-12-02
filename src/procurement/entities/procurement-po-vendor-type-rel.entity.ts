import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProcurementPo } from '../entities';
import { VendorType } from '../../vendor-type/entities/vendor-type.entity';
@Entity('procurment_po_vendor_type_rels')
export class ProcurementPoVendorTypeRel {
  @PrimaryGeneratedColumn()
  id: number;

  
  @Index('po_id-idx')
  @Column({ nullable: true, default: null })
  po_id: number;


  @Index('vendor_type_id-idx')
  @Column({ nullable: true, default: null })
  vendor_type_id: number;

  @Column({ default: 0 })
  fulfillment_status: number;

  
  @ManyToOne(() => ProcurementPo, (rel) => rel.procurementPoVendorTypeRel, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'po_id' })
  procurementPo: ProcurementPo;

  @ManyToOne(() => VendorType, (rel) => rel.procurementPoVendorTypeRel, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_type_id' })
  vendorTypes: VendorType;
}
