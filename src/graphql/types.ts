import { ObjectType, Field, ID, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class DealType {
  @Field(() => ID)
  _id: string;

  @Field()
  brand: string;

  @Field(() => Float)
  amount: number;

  @Field()
  status: string;

  @Field({ nullable: true })
  platform?: string;

  @Field({ nullable: true })
  deliverable?: string;

  @Field({ nullable: true })
  dueDate?: string;

  @Field({ nullable: true })
  contactEmail?: string;

  @Field({ nullable: true })
  notes?: string;

  @Field({ nullable: true })
  logo?: string;

  @Field({ nullable: true })
  createdAt?: string;
}

@ObjectType()
export class FanType {
  @Field(() => ID)
  _id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  handle?: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field()
  platform: string;

  @Field()
  tier: string;

  @Field(() => Int)
  engagementScore: number;

  @Field(() => Int)
  totalLikes: number;

  @Field(() => Int)
  comments: number;

  @Field(() => Int)
  shares: number;

  @Field({ nullable: true })
  country?: string;

  @Field()
  segment: string;

  @Field({ nullable: true })
  createdAt?: string;
}

@ObjectType()
export class InboxMessageType {
  @Field(() => ID)
  _id: string;

  @Field()
  from: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field()
  platform: string;

  @Field()
  type: string;

  @Field()
  message: string;

  @Field()
  read: boolean;

  @Field({ nullable: true })
  tag?: string;

  @Field({ nullable: true })
  createdAt?: string;
}

@ObjectType()
export class ContentIdeaType {
  @Field(() => ID)
  _id: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  reason?: string;

  @Field(() => [String])
  platforms: string[];

  @Field({ nullable: true })
  predictedReach?: string;

  @Field({ nullable: true })
  format?: string;

  @Field(() => Int)
  trendMatch: number;

  @Field({ nullable: true })
  bestTime?: string;

  @Field({ nullable: true })
  audienceType?: string;

  @Field({ nullable: true })
  contentType?: string;

  @Field(() => Int)
  engagementScore: number;

  @Field(() => [String])
  tags: string[];

  @Field({ nullable: true })
  generatedScript?: string;

  @Field({ nullable: true })
  createdAt?: string;
}

@ObjectType()
export class RevenueEntryType {
  @Field(() => ID)
  _id: string;

  @Field()
  month: string;

  @Field(() => Float)
  adsense: number;

  @Field(() => Float)
  brandDeals: number;

  @Field(() => Float)
  total: number;

  @Field({ nullable: true })
  source?: string;

  @Field()
  status: string;

  @Field({ nullable: true })
  createdAt?: string;
}

@ObjectType()
export class UserType {
  @Field(() => ID)
  _id: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  displayName?: string;

  @Field({ nullable: true })
  photo?: string;

  @Field({ nullable: true })
  youtubeChannelName?: string;
}

@ObjectType()
export class ScriptOutputType {
  @Field()
  ideaId: string;

  @Field()
  title: string;

  @Field()
  script: string;
}

@ObjectType()
export class DashboardStatsType {
  @Field()
  totalAudience: string;

  @Field()
  pendingRevenue: string;

  @Field(() => Int)
  activeCollabs: number;

  @Field()
  avgEngagement: string;
}

@ObjectType()
export class YoutubeVideoType {
  @Field()
  videoId: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  thumbnail?: string;

  @Field({ nullable: true })
  publishedAt?: string;

  @Field()
  views: string;

  @Field()
  likes: string;

  @Field()
  comments: string;

  @Field({ nullable: true })
  duration?: string;
}

@ObjectType()
export class YoutubeChannelType {
  @Field()
  channelName: string;

  @Field()
  channelId: string;

  @Field()
  subscriberCount: string;

  @Field()
  viewCount: string;

  @Field()
  videoCount: string;

  @Field({ nullable: true })
  thumbnail?: string;

  @Field({ nullable: true })
  description?: string;
}
