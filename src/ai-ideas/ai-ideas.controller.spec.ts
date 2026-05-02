import { Test, TestingModule } from '@nestjs/testing';
import { AiIdeasController } from './ai-ideas.controller';

describe('AiIdeasController', () => {
  let controller: AiIdeasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiIdeasController],
    }).compile();

    controller = module.get<AiIdeasController>(AiIdeasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
