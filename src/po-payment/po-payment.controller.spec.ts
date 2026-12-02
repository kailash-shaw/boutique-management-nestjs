import { Test, TestingModule } from '@nestjs/testing';
import { PoPaymentController } from './po-payment.controller';
import { PoPaymentService } from './po-payment.service';

describe('PoPaymentController', () => {
  let controller: PoPaymentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PoPaymentController],
      providers: [PoPaymentService],
    }).compile();

    controller = module.get<PoPaymentController>(PoPaymentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
