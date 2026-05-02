import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { AiIdeasService } from './ai-ideas.service';
import { ContentIdeaType, ScriptOutputType } from '../graphql/types';
import { CreateContentIdeaInput, GenerateScriptInput } from '../graphql/inputs';
import { ContentIdea } from '../schemas/content-idea.schema';

@Resolver()
export class AiIdeasResolver {
  constructor(private readonly aiIdeasService: AiIdeasService) {}

  private mapContentIdea(i: ContentIdea): ContentIdeaType {
    return {
      _id: i._id.toString(),
      title: i.title,
      reason: i.reason ?? undefined,
      platforms: i.platforms,
      predictedReach: i.predictedReach ?? undefined,
      format: i.format ?? undefined,
      trendMatch: i.trendMatch,
      bestTime: i.bestTime ?? undefined,
      audienceType: i.audienceType ?? undefined,
      contentType: i.contentType ?? undefined,
      engagementScore: i.engagementScore,
      tags: i.tags,
      generatedScript: i.generatedScript ?? undefined,
      createdAt: i.createdAt ? i.createdAt.toISOString() : undefined,
    };
  }

  @Query(() => [ContentIdeaType], { description: 'Get all AI content ideas' })
  async contentIdeas(): Promise<ContentIdeaType[]> {
    const ideas = await this.aiIdeasService.findAll();
    return ideas.map((i) => this.mapContentIdea(i));
  }

  @Query(() => ContentIdeaType, { description: 'Get a single content idea by ID' })
  async contentIdea(@Args('id', { type: () => ID }) id: string): Promise<ContentIdeaType> {
    const idea = await this.aiIdeasService.findOne(id);
    return this.mapContentIdea(idea);
  }

  @Mutation(() => ContentIdeaType, { description: 'Save a new content idea' })
  async createContentIdea(
    @Args('input') input: CreateContentIdeaInput,
  ): Promise<ContentIdeaType> {
    const idea = await this.aiIdeasService.create(input);
    return this.mapContentIdea(idea);
  }

  @Mutation(() => ScriptOutputType, { description: 'Generate a full script for an idea using Gemini AI' })
  async generateScript(
    @Args('input') input: GenerateScriptInput,
  ): Promise<ScriptOutputType> {
    return this.aiIdeasService.generateScript(input);
  }
}
