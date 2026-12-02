import { Test, TestingModule } from '@nestjs/testing';
import { DeductionReasonController } from './deduction-reason.controller';
import { DeductionReasonService } from './deduction-reason.service';

describe('DeductionReasonController', () => {
  let controller: DeductionReasonController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeductionReasonController],
      providers: [DeductionReasonService],
    }).compile();

    controller = module.get<DeductionReasonController>(DeductionReasonController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
