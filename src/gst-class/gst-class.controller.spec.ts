import { Test, TestingModule } from '@nestjs/testing';
import { GstClassController } from './gst-class.controller';
import { GstClassService } from './gst-class.service';

describe('GstClassController', () => {
  let controller: GstClassController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GstClassController],
      providers: [GstClassService],
    }).compile();

    controller = module.get<GstClassController>(GstClassController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
