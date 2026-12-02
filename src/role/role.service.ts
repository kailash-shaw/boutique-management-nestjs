import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRoleDto, UpdateRoleDto } from './dto';
import { RoleEntity } from './entities/role.entity';
import { Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private repository: Repository<RoleEntity>,
  ) {}

  async create(dto: CreateRoleDto) {
    const exData = await this.repository.findOne({
      where: { role_name: dto.role_name },
    });
    if (exData) {
      throw new BadRequestException('Role name already exists.');
    }

    const client = this.repository.create(dto);
    return this.repository.save(client);
  }

  findAll(query: any = null): Promise<RoleEntity[]> {
    const clause: any = {
      order: {
        role_name: 'asc',
      },
    };

    if (query.status != null) {
      clause.where = {
        status: query.status,
      };
    }
    return this.repository.find(clause);
  }

  findOne(id: number): Promise<RoleEntity> {
    return this.repository.findOne({ where: { id } });
  }

  async update(id: number, dto: UpdateRoleDto): Promise<RoleEntity> {
    const exData = await this.repository.findOne({
      where: { id: Not(id), role_name: dto.role_name },
    });
    if (exData) {
      throw new BadRequestException('Role name already exists.');
    }

    await this.repository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<any> {
    const exData = await this.repository.findOne({
      where: { id },
    });
    if (!exData) {
      throw new BadRequestException('Role name not found.');
    }
    return await this.repository.delete(id);
  }
}
