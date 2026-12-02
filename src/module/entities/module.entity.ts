import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { RoleModuleEntity } from '../../role-module/entities/role-module.entity';

@Entity('modules')
export class ModuleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  module_name: string;

  @Index('parent_id-idx')
  @Column({ nullable: true })
  parent_id: number | null;

  @Column({ default: 1 })
  status: number;

  @ManyToOne(() => ModuleEntity, (mod) => mod.sub_module, {
    nullable: true,
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: ModuleEntity;

  @OneToMany(() => ModuleEntity, (mod) => mod.parent)
  sub_module: ModuleEntity[];

  @OneToMany(() => RoleModuleEntity, (rel) => rel.modules)
  role_modules: RoleModuleEntity[];
}
