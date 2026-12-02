import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { GstClass } from './entities/gst-class.entity';
import { CreateGstClassDto, UpdateGstClassDto } from './dto';

@Injectable()
export class GstClassService {
  constructor(
    @InjectRepository(GstClass)
    private repo: Repository<GstClass>,
  ) {}

  findAll(status: number): Promise<GstClass[]> {
    const query: any = {};
    if (status) {
      if (status == 1) {
        query.where = {
          status: 1,
        };
      }
    }
    return this.repo.find(query);
  }

  async findOne(id: number): Promise<GstClass> {
    try {
      return await this.repo.findOneOrFail({ where: { id } });
    } catch (error) {
      throw new BadRequestException(`GstClass not found.`);
    }
  }

  async create(dto: CreateGstClassDto): Promise<GstClass> {
    const exData = await this.repo.findOne({
      where: { gst_class_name: dto.gst_class_name },
    });
    if (exData) {
      throw new BadRequestException('GstClass name already exists.');
    }
    const company = this.repo.create(dto);
    return this.repo.save(company);
  }

  async update(id: number, dto: UpdateGstClassDto): Promise<GstClass> {
    try {
      await this.findOne(id);

      const exData = await this.repo.findOne({
        where: { id: Not(id), gst_class_name: dto.gst_class_name },
      });
      if (exData) {
        throw new BadRequestException('GstClass name already exists.');
      }

      await this.repo.update(id, dto);
      return this.findOne(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      return await this.repo.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
}
