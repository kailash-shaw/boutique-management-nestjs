import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('settings')
export class Setting {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  setting_var: string;

  @Column({ default: null })
  var_title: string;

  @Column({ default: null })
  ubound: number;

  @Column({ default: null })
  lbound: number;

  @Column({ default: null })
  var_val: string;

  @Column({ default: 0 })
  ordering: number;

  @Column({ default: 1 })
  status: number;
}
