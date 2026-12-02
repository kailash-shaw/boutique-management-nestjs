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
// import {VendorType} from "../../vendor-type/entities/vendor-type.entity";
import { Category } from '../../category/entities/category.entity';

@Entity('vendor_category_servs')
export class VendorCategoryServ {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('vendor_id-idx')
  @Column({ default: null, nullable: true })
  vendor_id: number;

  @Index('cat_id-idx')
  @Column({ default: null, nullable: true })
  cat_id: number;

  @ManyToOne((type) => Category, (category) => category.vendorCategoryServ, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'cat_id' })
  category: Category;

  @ManyToOne((type) => Vendor, (vendor) => vendor.vendorTypeRels, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;
}
