import { Module } from '@nestjs/common';
import { DeductionReasonService } from './deduction-reason.service';
import { DeductionReasonController } from './deduction-reason.controller';
import { DeductionReason } from './entities/deduction-reason.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([DeductionReason])],
  controllers: [DeductionReasonController],
  providers: [DeductionReasonService],
})
export class DeductionReasonModule {}
