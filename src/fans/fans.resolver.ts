import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { FansService } from './fans.service';
import { FanType } from '../graphql/types';
import { CreateFanInput } from '../graphql/inputs';
import { Fan } from '../schemas/fan.schema';

@Resolver()
export class FansResolver {
  constructor(private readonly fansService: FansService) {}

  private mapFan(f: Fan): FanType {
    return {
      _id: f._id.toString(),
      name: f.name,
      handle: f.handle ?? undefined,
      avatar: f.avatar ?? undefined,
      platform: f.platform,
      tier: f.tier,
      engagementScore: f.engagementScore,
      totalLikes: f.totalLikes,
      comments: f.comments,
      shares: f.shares,
      country: f.country ?? undefined,
      segment: f.segment,
      createdAt: f.createdAt ? f.createdAt.toISOString() : undefined,
    };
  }

  @Query(() => [FanType], { description: 'Get all fans sorted by engagement score' })
  async fans(): Promise<FanType[]> {
    const fans = await this.fansService.findAll();
    return fans.map((f) => this.mapFan(f));
  }

  @Mutation(() => FanType, { description: 'Add a new fan to CRM' })
  async createFan(@Args('input') input: CreateFanInput): Promise<FanType> {
    const fan = await this.fansService.create(input);
    return this.mapFan(fan);
  }

  @Mutation(() => Boolean, { description: 'Remove a fan from CRM' })
  async deleteFan(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.fansService.delete(id);
  }
}
