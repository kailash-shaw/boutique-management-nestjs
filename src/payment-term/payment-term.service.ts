import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreatePaymentTermDto, UpdatePaymentTermDto } from './dto';
import { PaymentTerm } from './entities/payment-term.entity';

@Injectable()
export class PaymentTermService {
  constructor(
    @InjectRepository(PaymentTerm)
    private paymentTermRepository: Repository<PaymentTerm>,
  ) {}

  async findAll(query: any): Promise<PaymentTerm[]> {
    const options: any = {
      order: {
        days: 'asc',
      },
    };

    if (query.status) {
      options.where = options.where || [];
      options.where.push({ status: query.status });
    }

    if (query.term_for) {
      options.where = options.where || [];
      options.where.push({ term_for: query.term_for });
    }

    if (query.term_name) {
      options.where = options.where || [];
      options.where.push({ term_name: query.term_name });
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

    return await this.paymentTermRepository.find(options);
  }

  async findOne(id: number): Promise<PaymentTerm> {
    try {
      return await this.paymentTermRepository.findOneOrFail({ where: { id } });
    } catch (error) {
      throw new BadRequestException('Invalid payment term id.');
    }
  }

  async create(dto: CreatePaymentTermDto): Promise<PaymentTerm> {
    const termName = await this.paymentTermRepository.findOne({
      where: { term_name: dto.term_name, term_for: dto.term_for },
    });
    if (termName) {
      throw new BadRequestException('Term name already exists.');
    }

    const company = this.paymentTermRepository.create(dto);
    return this.paymentTermRepository.save(company);
  }

  async update(id: number, dto: UpdatePaymentTermDto): Promise<PaymentTerm> {
    const user = await this.paymentTermRepository.findOne({
      where: { id: Not(id), term_name: dto.term_name, term_for: dto.term_for },
    });
    if (user) {
      throw new BadRequestException('Term name already exists.');
    }

    await this.paymentTermRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.paymentTermRepository.delete(id);
  }
}
