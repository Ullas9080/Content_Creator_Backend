import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { RevenueService } from './revenue.service';
import { RevenueEntryType } from '../graphql/types';
import { CreateRevenueEntryInput } from '../graphql/inputs';
import { RevenueEntry } from '../schemas/revenue-entry.schema';

@Resolver()
export class RevenueResolver {
  constructor(private readonly revenueService: RevenueService) {}

  private mapRevenueEntry(e: RevenueEntry): RevenueEntryType {
    return {
      _id: e._id.toString(),
      month: e.month,
      adsense: e.adsense,
      brandDeals: e.brandDeals,
      total: e.total,
      source: e.source ?? undefined,
      status: e.status,
      createdAt: e.createdAt ? e.createdAt.toISOString() : undefined,
    };
  }

  @Query(() => [RevenueEntryType], { description: 'Get all monthly revenue entries' })
  async revenueEntries(): Promise<RevenueEntryType[]> {
    const entries = await this.revenueService.findAll();
    return entries.map((e) => this.mapRevenueEntry(e));
  }

  @Mutation(() => RevenueEntryType, { description: 'Add a monthly revenue entry' })
  async createRevenueEntry(
    @Args('input') input: CreateRevenueEntryInput,
  ): Promise<RevenueEntryType> {
    const entry = await this.revenueService.create(input);
    return this.mapRevenueEntry(entry);
  }
}
