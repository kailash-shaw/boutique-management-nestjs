import { Test, TestingModule } from '@nestjs/testing';
import { RoleModuleController } from './role-module.controller';
import { RoleModuleService } from './role-module.service';

describe('RoleModuleController', () => {
  let controller: RoleModuleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleModuleController],
      providers: [RoleModuleService],
    }).compile();

    controller = module.get<RoleModuleController>(RoleModuleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
