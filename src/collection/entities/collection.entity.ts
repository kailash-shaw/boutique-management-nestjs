import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ProductCollection } from '../entities';
@Entity('collections')
export class Collection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  collection_name: string;

  @Column({ nullable: true, default: 0 })
  total_prod_count: number;

  @Column({ type: 'date' })
  start_date: Date | null;

  @Column({ type: 'date', default: null })
  end_date: Date | null;

  @Column({ nullable: true })
  status: number;

  @OneToMany(() => ProductCollection, (rel) => rel.collections)
  productCollections: ProductCollection[];
}
