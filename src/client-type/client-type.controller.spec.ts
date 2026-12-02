import { Test, TestingModule } from '@nestjs/testing';
import { ClientTypeController } from './client-type.controller';
import { ClientTypeService } from './client-type.service';

describe('ClientTypeController', () => {
  let controller: ClientTypeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientTypeController],
      providers: [ClientTypeService],
    }).compile();

    controller = module.get<ClientTypeController>(ClientTypeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
