import { Test, TestingModule } from '@nestjs/testing';
import { AiIdeasService } from './ai-ideas.service';

describe('AiIdeasService', () => {
  let service: AiIdeasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AiIdeasService],
    }).compile();

    service = module.get<AiIdeasService>(AiIdeasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
