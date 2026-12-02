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

import { Client } from '../entities';
import { Vendor } from '../../vendor/entities';

@Entity('states')
export class State {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  country_id: string | null;

  @Column({ default: 1 })
  status: number;

  @OneToMany(() => Client, (rel) => rel.state)
  clients: Client[];

  @OneToMany(() => Vendor, (rel) => rel.state)
  vendors: Vendor[];
}
