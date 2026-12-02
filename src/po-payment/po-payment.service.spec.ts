import { Test, TestingModule } from '@nestjs/testing';
import { PoPaymentService } from './po-payment.service';

describe('PoPaymentService', () => {
  let service: PoPaymentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PoPaymentService],
    }).compile();

    service = module.get<PoPaymentService>(PoPaymentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
