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
import { ModuleEntity } from '../../module/entities/module.entity';

@Entity('role_modules')
export class RoleModuleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index('role_id-idx')
  @Column({ default: null, nullable: true })
  role_id: number | null;

  @Index('module_id-idx')
  @Column({ default: null, nullable: true,  })
  module_id: number | null;

  @Column({ default: 1 })
  view: number;

  @Column({ default: 1 })
  edit: number;

  @Column({ default: 1 })
  add: number;

  @Column({ default: 1 })
  delete: number;

  @Column({ default: 1 })
  show_contact_info: number;

  @Column({ default: 1 })
  show_financial_info: number;

  @Column({ default: 1 })
  status: number;

  //   @CreateDateColumn({ name: 'created_at' })
  //   createdAt: Date;

  //   @UpdateDateColumn({ name: 'updated_at' })
  //   updatedAt: Date;

  @ManyToOne(() => RoleEntity, (rel) => rel.role_modules, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'role_id' })
  roles: RoleEntity;

  @ManyToOne(() => ModuleEntity, (rel) => rel.role_modules, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'module_id' })
  modules: ModuleEntity;
}
