import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToMany,
  JoinColumn,
  ManyToOne,
  Index,
} from 'typeorm';

import { Collection } from '../entities';
import { Product } from '../../product/entities/product.entity';

@Entity('product_collections')
export class ProductCollection {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('collection_id-idx')
  @Column({ nullable: true, default: null })
  collection_id: number;

  @Index('product_id-idx')
  @Column({ nullable: true, default: null })
  product_id: number;

  @ManyToOne(() => Collection, (rel) => rel.productCollections, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'collection_id' })
  collections: Collection;

  @ManyToOne(() => Product, (rel) => rel.productCollections, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'product_id' })
  products: Product;
}
