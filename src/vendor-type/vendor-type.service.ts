import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VendorType } from './entities/vendor-type.entity';
import { VendorTypeDto } from './dto';

@Injectable()
export class VendorTypeService {
  constructor(
    @InjectRepository(VendorType)
    private vendorTypeRepository: Repository<VendorType>,
  ) {}

  async findAll(params = null): Promise<VendorType[]> {
    const clause: any = {
      order: {
        seq_no: 'asc',
      },
    };
    // console.log('status', status);

    if (params.status != null) {
      clause.where = {
        status: params.status,
      };
    }
    return await this.vendorTypeRepository.find(clause);
  }

  findOne(id: number): Promise<VendorType> {
    return this.vendorTypeRepository.findOne({ where: { id } });
  }

  async update(id: number, dto: VendorTypeDto): Promise<VendorType> {
    await this.vendorTypeRepository.update(id, dto);
    return this.findOne(id);
  }
}
