import { Test, TestingModule } from '@nestjs/testing';
import { GstClassService } from './gst-class.service';

describe('GstClassService', () => {
  let service: GstClassService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GstClassService],
    }).compile();

    service = module.get<GstClassService>(GstClassService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
