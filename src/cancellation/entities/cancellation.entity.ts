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

import { CancellationDetails } from '../entities';

import { Order } from '../../order/entities/order.entity';
@Entity('cancellation_slot')
export class Cancellation {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('order_id-idx')
  @Column({ nullable: true })
  order_id: number | null;

  @Index('credit_invoice_no-idx')
  @Column({ default: null })
  credit_invoice_no: string;

  @Column({ nullable: true, type: 'date' })
  cancel_date: Date | null;

  @Column({ default: 0, type: 'decimal', precision: 10, scale: 2 })
  refund_amount?: number;

  @Column({ default: 0, type: 'decimal', precision: 10, scale: 2 })
  shipping_charge?: number;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ default: 0 })
  is_fully_cancelled: number;

  @Column({ default: 0 })
  refund_status: number;

  @Column({ default: 1 })
  status: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => CancellationDetails, (rel) => rel.cancellations)
  cancellationDetails: CancellationDetails[];

  @ManyToOne(() => Order, (rel) => rel.cancellations, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'order_id' })
  orders: Order;
}
