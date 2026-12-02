import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateDeductionReasonDto, UpdateDeductionReasonDto } from './dto';
import { DeductionReason } from './entities/deduction-reason.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
@Injectable()
export class DeductionReasonService {
  constructor(
    @InjectRepository(DeductionReason)
    private repo: Repository<DeductionReason>,
  ) {}

  async create(dto: CreateDeductionReasonDto): Promise<DeductionReason> {
    const exData = await this.repo.findOne({
      where: { reason_title: dto.reason_title },
    });
    if (exData) {
      throw new BadRequestException('Deduction reason title already exists.');
    }
    const company = this.repo.create(dto);
    return this.repo.save(company);
  }

  findAll(): Promise<DeductionReason[]> {
    return this.repo.find();
  }

  async findOne(id: number): Promise<DeductionReason> {
    try {
      return await this.repo.findOneOrFail({ where: { id } });
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(
    id: number,
    dto: UpdateDeductionReasonDto,
  ): Promise<DeductionReason> {
    await this.findOne(id);
    const exData = await this.repo.findOne({
      where: { id: Not(id), reason_title: dto.reason_title },
    });
    if (exData) {
      throw new BadRequestException('Payment method name already exists.');
    }
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return await this.repo.delete(id);
  }
}
