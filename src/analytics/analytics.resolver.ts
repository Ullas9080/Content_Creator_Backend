import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards, NotFoundException } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { YoutubeService } from './youtube.service';
import { RevenueService } from '../revenue/revenue.service';
import { DealsService } from '../deals/deals.service';
import { InboxMessageType, DashboardStatsType } from '../graphql/types';
import { CreateInboxMessageInput } from '../graphql/inputs';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { InboxMessage } from '../schemas/inbox-message.schema';

@Resolver()
export class AnalyticsResolver {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly youtubeService: YoutubeService,
    private readonly revenueService: RevenueService,
    private readonly dealsService: DealsService,
  ) {}

  private mapInboxMessage(m: InboxMessage): InboxMessageType {
    return {
      _id: m._id.toString(),
      from: m.from,
      avatar: m.avatar ?? undefined,
      platform: m.platform,
      type: m.type,
      message: m.message,
      read: m.read,
      tag: m.tag ?? undefined,
      createdAt: m.createdAt ? m.createdAt.toISOString() : undefined,
    };
  }

  @Query(() => [InboxMessageType], { description: 'Get all inbox messages' })
  async inboxMessages(): Promise<InboxMessageType[]> {
    const msgs = await this.analyticsService.findAllMessages();
    return msgs.map((m) => this.mapInboxMessage(m));
  }

  @Query(() => DashboardStatsType, { description: 'Get dashboard overview KPIs' })
  @UseGuards(GqlAuthGuard)
  async dashboardStats(@CurrentUser() user: any): Promise<DashboardStatsType> {
    console.log(`Resolver: dashboardStats called for user ${user.userId}`);
    try {
      const updatedUser = await this.youtubeService.getYoutubeStats(user.userId);
      
      const pendingRev = await this.revenueService.totalPending();
      const activeDeals = await this.dealsService.findAll();
      const activeCount = activeDeals.filter(d => d.status !== 'completed').length;

      let formatAudience = (num: string | null | undefined) => {
        if (!num || num === '0') return 'Not Found';
        const n = parseInt(num, 10);
        if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
        return n.toString();
      };

      const stats = {
        totalAudience: formatAudience(updatedUser.subscriberCount),
        pendingRevenue: `$${pendingRev.toLocaleString()}`,
        activeCollabs: activeCount,
        avgEngagement: '8.2%',
      };
      
      console.log('Resolver: Returning stats:', stats);
      return stats;
    } catch (e) {
       console.error('Resolver: Dashboard Stats Error:', e.message);
       return {
        totalAudience: 'Error',
        pendingRevenue: '$0',
        activeCollabs: 0,
        avgEngagement: '0%',
      };
    }
  }

  @Mutation(() => InboxMessageType, { description: 'Add a message to the inbox' })
  async createInboxMessage(
    @Args('input') input: CreateInboxMessageInput,
  ): Promise<InboxMessageType> {
    const msg = await this.analyticsService.createMessage(input);
    return this.mapInboxMessage(msg);
  }

  @Mutation(() => InboxMessageType, { description: 'Mark a message as read' })
  async markMessageRead(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<InboxMessageType> {
    const msg = await this.analyticsService.markRead(id);
    if (!msg) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }
    return this.mapInboxMessage(msg);
  }
}
