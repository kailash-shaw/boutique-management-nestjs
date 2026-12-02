import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RoleModuleEntity } from '../../role-module/entities/role-module.entity';
import { UserRoleEntity } from '../../role-module/entities/user-role.entity';
@Entity('roles')
export class RoleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  role_name: string;

  @Column({ default: 1 })
  status: number;

  @OneToMany(() => RoleModuleEntity, (rel) => rel.roles)
  role_modules: RoleModuleEntity[];

  @OneToMany(() => UserRoleEntity, (rel) => rel.userRole)
  roles: UserRoleEntity[];
}
