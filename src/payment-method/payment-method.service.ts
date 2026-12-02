import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { PaymentMethod } from './entities/payment-method.entity';
import { PaymentMethodDto } from './dto';

@Injectable()
export class PaymentMethodService {
  constructor(
    @InjectRepository(PaymentMethod)
    private paymentMethodeRepository: Repository<PaymentMethod>,
  ) {}

  findAll(query = null): Promise<PaymentMethod[]> {
    const clause: any = {
      order: {
        method_name: 'asc',
      },
    };

    if (query.status != null) {
      clause.where = {
        status: query.status,
      };
    }
    return this.paymentMethodeRepository.find(clause);
  }

  async findOne(id: number): Promise<PaymentMethod> {
    try {
      return await this.paymentMethodeRepository.findOneOrFail({
        where: { id },
      });
    } catch (error) {
      throw new BadRequestException('Payment method not found.');
    }
  }

  async create(dto: PaymentMethodDto): Promise<PaymentMethod> {
    const exData = await this.paymentMethodeRepository.findOne({
      where: { method_name: dto.method_name },
    });
    if (exData) {
      throw new BadRequestException('Payment method name already exists.');
    }

    const data = this.paymentMethodeRepository.create(dto);
    return this.paymentMethodeRepository.save(data);
  }

  async update(id: number, dto: PaymentMethodDto): Promise<PaymentMethod> {
    const exData = await this.paymentMethodeRepository.findOne({
      where: { id: Not(id), method_name: dto.method_name },
    });
    if (exData) {
      throw new BadRequestException('Payment method name already exists.');
    }

    await this.paymentMethodeRepository.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    try {
      await this.findOne(id);
      await this.paymentMethodeRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
}
