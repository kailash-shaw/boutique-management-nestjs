import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  Index,
} from 'typeorm';

import { Order } from '../order/entities/order.entity';
import { UserRoleEntity } from '../role-module/entities/user-role.entity';
import { Procurement } from '../procurement/entities';
import { UserType } from '../common/enum/user-type.enum';
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('company_id-idx')
  @Column()
  company_id: number;

  @Column()
  first_name: string;

  @Column({ nullable: true })
  middle_name: string;

  @Column({ nullable: true })
  last_name: string;

  @Column({ nullable: true })
  primary_ph_no: string;

  @Column({ nullable: true })
  addl_ph_no: string;

  @Column({ nullable: true })
  whatsapp_no: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  image: string;

  @Column({ nullable: true })
  pan_no: string;

  @Column({ nullable: true })
  aadhar_no: string;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.SALESMAN,
  })
  user_type: number;

  @Index('email-idx')
  @Column({ length: 150 })
  email: string;

  @Column()
  password: string;

  @Index('status-idx')
  @Column({ default: 1 })
  status: number;

  @OneToMany(() => Order, (order) => order.user)
  order: Order[];

  @OneToMany(() => UserRoleEntity, (rel) => rel.users)
  userRole: UserRoleEntity[];

  @OneToMany(() => Procurement, (rel) => rel.users)
  procurements: Procurement[];
}
