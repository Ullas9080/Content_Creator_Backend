import { Module } from '@nestjs/common';
import {  TypeOrmModule  } from '@nestjs/typeorm';
import { AiIdeasService } from './ai-ideas.service';
import { AiIdeasResolver } from './ai-ideas.resolver';
import { ContentIdea } from '../schemas/content-idea.schema';

@Module({
  imports: [
    TypeOrmModule.forFeature([ContentIdea]),
  ],
  providers: [AiIdeasService, AiIdeasResolver],
  exports: [AiIdeasService],
})
export class AiIdeasModule {}
