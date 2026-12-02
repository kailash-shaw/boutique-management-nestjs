import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ClientType } from './entities/client-type.entity';
import { CreateClientTypeDto, UpdateClientTypeDto } from './dto';

@Injectable()
export class ClientTypeService {
  constructor(
    @InjectRepository(ClientType)
    private clientTypeRepository: Repository<ClientType>,
  ) {}

  findAll(status: number): Promise<ClientType[]> {
    const query: any = {};
    if (status) {
      if (status == 1) {
        query.where = {
          status: 1,
        };
      }
    }
    return this.clientTypeRepository.find(query);
  }

  findOne(id: number): Promise<ClientType> {
    return this.clientTypeRepository.findOne({ where: { id } });
  }

  create(createClientTypeDto: CreateClientTypeDto): Promise<ClientType> {
    const company = this.clientTypeRepository.create(createClientTypeDto);
    return this.clientTypeRepository.save(company);
  }

  async update(
    id: number,
    updateClientTypeDto: UpdateClientTypeDto,
  ): Promise<ClientType> {
    await this.clientTypeRepository.update(id, updateClientTypeDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.clientTypeRepository.delete(id);
  }
}
