import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSettingDto, UpdateSettingDto, settingVarible } from './dto';
import { Setting } from './entities/setting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository, In } from 'typeorm';

@Injectable()
export class SettingService {
  constructor(
    @InjectRepository(Setting)
    private repository: Repository<Setting>,
  ) {}

  async create(dto: CreateSettingDto) {
    const exData = await this.repository.findOne({
      where: { setting_var: dto.setting_var },
    });
    if (exData) {
      throw new BadRequestException('Setting title already exists.');
    }

    const client = this.repository.create(dto);
    return this.repository.save(client);
  }

  findAll(query: any = null): Promise<Setting[]> {
    const clause: any = {
      order: {
        ordering: 'asc',
      },
    };

    if (query.status != null) {
      clause.where = {
        status: query.status,
      };
    }
    return this.repository.find(clause);
  }

  findOne(id: number): Promise<Setting> {
    try {
      return this.repository.findOneOrFail({ where: { id } });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  findByIn(dto: settingVarible): Promise<Setting[]> {
    try {
      return this.repository.find({
        where: { setting_var: In(dto.setting_var) },
      });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(id: number, dto: UpdateSettingDto): Promise<Setting> {
    const exData = await this.repository.findOne({
      where: { id: Not(id), setting_var: dto.setting_var },
    });
    if (exData) {
      throw new BadRequestException('Setting title already exists.');
    }

    await this.repository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<any> {
    try {
      await this.findOne(id);
      return await this.repository.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
}
