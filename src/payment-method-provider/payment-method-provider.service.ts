import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Not, Repository } from 'typeorm';
import { PaymentMethodProvider } from './entities/payment-method-provider.entity';
import {
  CreatePaymentMethodProviderDto,
  UpdatePaymentMethodProviderDto,
  PaymentMethodProviderPaginationDto,
} from './dto';
import { PaginatedDto } from '../common/dto';

@Injectable()
export class PaymentMethodProviderService {
  constructor(
    @InjectRepository(PaymentMethodProvider)
    private repository: Repository<PaymentMethodProvider>,
  ) {}

  async create(dto: CreatePaymentMethodProviderDto) {
    const exData = await this.repository.findOne({
      where: { account_no: dto.account_no },
    });
    if (exData) {
      throw new BadRequestException('Account number already exists.');
    }

    const client = this.repository.create(dto);
    return this.repository.save(client);
  }

  async findAll(
    pagination: PaymentMethodProviderPaginationDto,
  ): Promise<PaginatedDto<PaymentMethodProvider>> {
    const {
      page,
      limit,
      sort,
      sortDirection,
      search,
      payment_method_id,
      client_id,
      account_type,
      account_name,
      ifsc_code,
      bank_name,
      branch_name,
      account_no,
      status,
    } = pagination;

    /***:- Construct query options  -:***/
    const options: any = {
      relations: ['paymentMethod', 'clients', 'vendors'], // Load the ClientType relation
      take: limit,
      skip: (page - 1) * limit,
    };

    /***:- Searching  -:***/
    if (search) {
      options.where = [
        { account_name: Like(`%${search}%`) },
        { address: Like(`%${search}%`) },
        { city: Like(`%${search}%`) },
        { country: Like(`%${search}%`) },
        { phone_primary: Like(`%${search}%`) },
        { email: Like(`%${search}%`) },
      ];
    }

    /***:- Filter by Product Type  -:***/
    if (payment_method_id) {
      options.where = options.where || [];
      options.where.push({ payment_method_id: payment_method_id });
    }

    if (account_type) {
      options.where = options.where || [];
      options.where.push({ account_type: account_type });
    }

    if (account_name) {
      options.where = options.where || [];
      options.where.push({ account_name: Like(`%${account_name}%`) });
    }
    if (account_no) {
      options.where = options.where || [];
      options.where.push({ account_no: Like(`%${account_no}%`) });
    }

    if (ifsc_code) {
      options.where = options.where || [];
      options.where.push({ ifsc_code: ifsc_code });
    }

    if (branch_name) {
      options.where = options.where || [];
      options.where.push({ branch_name: Like(`%${branch_name}%`) });
    }

    if (bank_name) {
      options.where = options.where || [];
      options.where.push({ bank_name: bank_name });
    }

    /***:- Filter by Product Type  -:***/
    if (client_id) {
      options.where = options.where || [];
      options.where.push({ client_id: client_id });
    }
    if (status) {
      options.where = options.where || [];
      options.where.push({ status: status });
    }

    /***:- Sorting  -:***/
    if (sort) {
      options.order = {
        [sort]: sortDirection ? sortDirection.toUpperCase() : 'ASC',
      }; // Default to ascending order
    }

    // convert or to and
    if (options.where) {
      const whereArray = options.where;
      delete options.where;
      const whereObject = whereArray.reduce((acc, obj) => {
        return { ...acc, ...obj };
      }, {});
      options.where = whereObject;
    }

    /***:- Fetch data and total count  -:***/
    const [data, itemCount] = await this.repository.findAndCount(options);

    /***:- Return PaginatedDto  -:***/
    return new PaginatedDto(data, page, limit, itemCount);
  }

  async findOne(id: number): Promise<PaymentMethodProvider> {
    try {
      return await this.repository.findOneOrFail({
        where: { id },
        relations: ['paymentMethod', 'clients', 'vendors'],
      });
    } catch (error) {
      throw new BadRequestException('Invalid request.');
    }
  }

  async update(
    id: number,
    dto: UpdatePaymentMethodProviderDto,
  ): Promise<PaymentMethodProvider> {
    await this.findOne(id);

    const exData = await this.repository.findOne({
      where: { id: Not(id), account_no: dto.account_no },
    });
    if (exData) {
      throw new BadRequestException('Account number already exists.');
    }

    await this.repository.update(id, dto);
    return await this.findOne(id);
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return await this.repository.delete(id);
  }
}
