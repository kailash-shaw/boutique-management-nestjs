import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Product } from '../../product/entities/product.entity';
@Entity('gst_class')
export class GstClass {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  gst_class_name: string;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  percentage: number | null;

  @Column({ nullable: true })
  status: number;

  @OneToMany(() => Product, (rel) => rel.gstClass)
  products: Product[];
}
