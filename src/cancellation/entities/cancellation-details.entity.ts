import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { Cancellation } from '../entities';
import { OrderLineItem } from '../../order/entities/order-line-item.entity';

@Entity('cancellation_slot_details')
export class CancellationDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('slot_id-idx')
  @Column({ nullable: true })
  slot_id: number | null;

  @Index('line_item_id-idx')
  @Column({ nullable: true })
  line_item_id: number | null;

  @Column({ nullable: true })
  returned_qty: number | null;

  @Column({ nullable: true })
  replaced_qty: number | null;

  @Column({ nullable: true })
  cancelled_qty: number | null;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
  refund_amount: number | null;

  // @Column({ default: 0 })
  // refund_status: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Cancellation, (rel) => rel.cancellationDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'slot_id' })
  cancellations: Cancellation;

  @ManyToOne(() => OrderLineItem, (cat) => cat.cancellationDetails, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'line_item_id' })
  orderLineItem: OrderLineItem;
}
