import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProcurementItem } from '../entities';

@Entity('procurement_fullfillment_items')
export class ProcurementFullfillmentItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  po_item_id?: number | null;

  @Column({ nullable: true })
  uom: string | null;

  @Column({ nullable: true })
  qty: number | null;

  @Column({ nullable: true })
  delivery_method: string | null;

  @Column({ nullable: true, type: 'date' })
  fulfillment_date: Date | null;

  // date time
  @Column({ nullable: true })
  shipped_on: Date | null;

  @Column({ nullable: true })
  shipping_info: string | null;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => ProcurementItem, (rel) => rel.procurementFullfillmentItems, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'po_item_id' })
  procurementItem: ProcurementItem;

  // @OneToMany(() => ProcurementSellRel, (rel) => rel.procurementFullfillmentItem)
  // procurementSellRels: ProcurementSellRel[];
}
