import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Not, Repository } from 'typeorm';
import {
  CreateShippingProviderDto,
  UpdateShippingProviderDto,
  ShippingProviderPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';

import { ShippingProvider } from './entities/shipping-provider.entity';

@Injectable()
export class ShippingProviderService {
  constructor(
    @InjectRepository(ShippingProvider)
    private repository: Repository<ShippingProvider>,
  ) {}

  async create(dto: CreateShippingProviderDto): Promise<ShippingProvider> {
    const exComp = await this.repository.findOne({
      where: { shipping_comp_name: dto.shipping_comp_name },
    });
    if (exComp) {
      throw new BadRequestException('Shipping company name already exists.');
    }

    const data = this.repository.create(dto);
    return this.repository.save(data);
  }

  async findAll(
    pagination: ShippingProviderPaginationDto,
  ): Promise<PaginatedDto<ShippingProvider>> {
    const { page, limit, sort, sortDirection, search } = pagination;

    /***:- Construct query options  -:***/
    const options: any = {
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = [{ shipping_comp_name: Like(`%${search}%`) }];
    }

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    /***:- Fetch data and total count  -:***/
    const [data, itemCount] = await this.repository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  findOne(id: number): Promise<ShippingProvider> {
    return this.repository.findOne({ where: { id } });
  }

  async update(
    id: number,
    dto: UpdateShippingProviderDto,
  ): Promise<ShippingProvider> {
    const exComp = await this.repository.findOne({
      where: { id: Not(id), shipping_comp_name: dto.shipping_comp_name },
    });
    if (exComp) {
      throw new BadRequestException('Shipping company name already exists.');
    }
    await this.repository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
