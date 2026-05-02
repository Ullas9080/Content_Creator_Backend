import { Test, TestingModule } from '@nestjs/testing';
import { FansController } from './fans.controller';

describe('FansController', () => {
  let controller: FansController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FansController],
    }).compile();

    controller = module.get<FansController>(FansController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
