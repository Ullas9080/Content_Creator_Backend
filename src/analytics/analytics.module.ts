import { Module } from '@nestjs/common';
import {  TypeOrmModule  } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsResolver } from './analytics.resolver';
import { YoutubeService } from './youtube.service';
import { InboxMessage } from '../schemas/inbox-message.schema';
import { User } from '../schemas/user.schema';
import { SocialMedia } from '../schemas/social-media.schema';
import { RevenueModule } from '../revenue/revenue.module';
import { DealsModule } from '../deals/deals.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InboxMessage, User, SocialMedia]),
    RevenueModule,
    DealsModule,
  ],
  providers: [AnalyticsService, AnalyticsResolver, YoutubeService],
  exports: [AnalyticsService, YoutubeService],
})
export class AnalyticsModule {}
