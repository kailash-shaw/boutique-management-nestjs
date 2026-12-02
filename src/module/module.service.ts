import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateModuleDto, UpdateModuleDto } from './dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Like, Not, Repository } from 'typeorm';
import { ModuleEntity } from './entities/module.entity';

@Injectable()
export class ModuleService {
  constructor(
    @InjectRepository(ModuleEntity)
    private repository: Repository<ModuleEntity>,
  ) {}

  async create(dto: CreateModuleDto): Promise<ModuleEntity> {
    /***:- module unique checking -:***/
    let msg = 'Module';
    const query = this.repository.createQueryBuilder('modules');
    query.andWhere('modules.module_name = :module_name', {
      module_name: dto.module_name,
    });

    /***:- submodule unique checking -:***/
    if (dto.parent_id) {
      msg = 'Sub module';
      query.andWhere('modules.parent_id = :parent_id', {
        parent_id: dto.parent_id,
      });
    }

    const exCat = await query.getMany();

    if (exCat.length > 0) {
      throw new BadRequestException(`${msg} name already exists.`);
    }

    const category = this.repository.create(dto);
    return this.repository.save(category);
  }

  async findAll(params: any): Promise<ModuleEntity[]> {
    const query: any = {
      where: {},
      relations: ['parent', 'sub_module'],
      order: {
        module_name: 'ASC',
      },
    };

    // Handle status filter
    if (params.status) {
      if (params.status === 'active') {
        query.where.status = 1; // Set status to active
      }
    }

    // Handle parent_id filter ....
    if (params.parent_id) {
      query.where.parent_id =
        params.parent_id == 'null' ? IsNull() : params.parent_id;
    }
    // Handle parent_id filter
    if (params.parent_type) {
      if (params.parent_type == 'parent') {
        query.where.parent_id = IsNull();
      } else if (params.parent_type == 'sub_module') {
        query.where.parent_id = Not(IsNull());
      }
    }

    /***:- like search  -:***/
    if (params.search) {
      query.where.module_name = Like(`%${params.search}%`);
    }

    return await this.repository.find(query);
  }

  async findOne(id: number): Promise<ModuleEntity> {
    const data = await this.repository.findOne({
      where: { id },
    });
    if (!data) {
      throw new BadRequestException('Invalid id.');
    }
    return data;
  }

  async update(id: number, dto: UpdateModuleDto): Promise<ModuleEntity> {
    /***:- category unique checking -:***/
    let msg = 'Module';
    const query = this.repository.createQueryBuilder('modules');
    query.andWhere('modules.id != :id', { id });
    query.andWhere('modules.module_name = :module_name', {
      module_name: dto.module_name,
    });

    /***:- subcategory unique checking -:***/
    if (dto.parent_id) {
      msg = 'Sub module';
      query.andWhere('modules.parent_id = :parent_id', {
        parent_id: dto.parent_id,
      });
    }

    const exCat = await query.getMany();

    if (exCat.length > 0) {
      throw new BadRequestException(`${msg} name already exists.`);
    }

    await this.repository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return await this.repository.delete(id);
  }
}
