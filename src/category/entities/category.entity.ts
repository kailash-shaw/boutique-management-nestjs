import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';

import { Product } from '../../product/entities/product.entity';
import { VendorCategoryServ } from '../../vendor/entities/vendor-category-serv.entity';
import { CategoryType } from '../../common/enum/category-type.enum';
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category_name: string;

  @Index('parent_id-idx')
  @Column({ nullable: true })
  parent_id: number | null;

  @Column({
    type: 'enum',
    enum: CategoryType,
    default: CategoryType.Level_1,
  })
  type: string;

  @Column({ default: 1 })
  status: number;

  @ManyToOne(() => Category, (category) => category.subcategories, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Category;

  @OneToMany(() => Category, (category) => category.parent)
  subcategories: Category[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @OneToOne(
    () => VendorCategoryServ,
    (vendorCategoryServ) => vendorCategoryServ.vendor,
  )
  vendorCategoryServ: VendorCategoryServ;
}
