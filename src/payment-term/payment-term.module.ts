import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentTermService } from './payment-term.service';
import { PaymentTermController } from './payment-term.controller';
import { PaymentTerm } from './entities/payment-term.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentTerm])],
  controllers: [PaymentTermController],
  providers: [PaymentTermService],
})
export class PaymentTermModule {}
