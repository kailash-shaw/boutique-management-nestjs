import { Test, TestingModule } from '@nestjs/testing';
import { DeductionReasonService } from './deduction-reason.service';

describe('DeductionReasonService', () => {
  let service: DeductionReasonService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeductionReasonService],
    }).compile();

    service = module.get<DeductionReasonService>(DeductionReasonService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
