import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Client } from '../../client/entities/client.entity';
@Entity('client_types')
export class ClientType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type_name: string;

  @Column({ nullable: true })
  status: number;

  @OneToMany(() => Client, (client) => client.clientType)
  client: Client[];
}
