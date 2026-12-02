import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Client } from '../entities';

@Entity('client_contacts')
export class ClientContact {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('client_id-idx')
  @Column({ nullable: true })
  client_id?: number | null;

  @Column({ nullable: true })
  fname: string | null;

  @Column({ nullable: true })
  lname: string | null;

  @Index('email-idx')
  @Column({ nullable: true })
  email: string | null;

  @Column({ nullable: true })
  ph_no1: string | null;

  @Column({ nullable: true })
  ph_no2: string | null;

  @Column({ nullable: true })
  whatsapp_number: string | null;

  @Column({ type: 'date', default: null })
  bday: Date | null;

  @Column({ type: 'date', default: null })
  aday: Date | null;

  @Column({ default: 1 })
  is_primary: number | null;

  @Column({ default: 1 })
  status: number;
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Client, (clientType) => clientType.clientContact, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_id' })
  client: Client;
}
