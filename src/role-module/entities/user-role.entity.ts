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

import { RoleEntity } from '../../role/entities/role.entity';
import { User } from '../../user/user.entity';

@Entity('user_roles')
export class UserRoleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('user_id-idx')
  @Column({ nullable: true })
  user_id: number | null;

  @Index('role_id-idx')
  @Column({ nullable: true })
  role_id: number | null;

  @Column({ default: 1 })
  status: number;

  @ManyToOne(() => RoleEntity, (rel) => rel.role_modules, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'role_id' })
  userRole: RoleEntity;

  @ManyToOne(() => User, (rel) => rel.userRole, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  users: User;
}
