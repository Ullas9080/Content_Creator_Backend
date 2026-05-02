import { InputType, Field, Float, Int } from '@nestjs/graphql';
import { IsEmail, IsOptional, IsNumber, IsString, Min } from 'class-validator';

@InputType()
export class CreateDealInput {
  @Field()
  @IsString()
  brand: string;

  @Field(() => Float)
  @IsNumber()
  @Min(0)
  amount: number;

  @Field({ nullable: true })
  @IsOptional()
  platform?: string;

  @Field({ nullable: true })
  @IsOptional()
  deliverable?: string;

  @Field({ nullable: true })
  @IsOptional()
  dueDate?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @Field({ nullable: true })
  @IsOptional()
  notes?: string;

  @Field({ nullable: true })
  @IsOptional()
  logo?: string;
}

@InputType()
export class UpdateDealStatusInput {
  @Field()
  id: string;

  @Field()
  status: string;
}

@InputType()
export class CreateFanInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  handle?: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field({ nullable: true })
  platform?: string;

  @Field({ nullable: true })
  tier?: string;

  @Field(() => Int, { nullable: true })
  engagementScore?: number;

  @Field(() => Int, { nullable: true })
  totalLikes?: number;

  @Field(() => Int, { nullable: true })
  comments?: number;

  @Field(() => Int, { nullable: true })
  shares?: number;

  @Field({ nullable: true })
  country?: string;

  @Field({ nullable: true })
  segment?: string;
}

@InputType()
export class CreateInboxMessageInput {
  @Field()
  from: string;

  @Field({ nullable: true })
  avatar?: string;

  @Field({ nullable: true })
  platform?: string;

  @Field({ nullable: true })
  type?: string;

  @Field()
  message: string;

  @Field({ nullable: true })
  tag?: string;
}

@InputType()
export class CreateContentIdeaInput {
  @Field()
  title: string;

  @Field({ nullable: true })
  reason?: string;

  @Field(() => [String], { nullable: true })
  platforms?: string[];

  @Field({ nullable: true })
  predictedReach?: string;

  @Field({ nullable: true })
  format?: string;

  @Field(() => Int, { nullable: true })
  trendMatch?: number;

  @Field({ nullable: true })
  bestTime?: string;

  @Field({ nullable: true })
  audienceType?: string;

  @Field({ nullable: true })
  contentType?: string;

  @Field(() => Int, { nullable: true })
  engagementScore?: number;

  @Field(() => [String], { nullable: true })
  tags?: string[];
}

@InputType()
export class GenerateScriptInput {
  @Field()
  ideaId: string;

  @Field({ nullable: true })
  extraContext?: string;
}

@InputType()
export class CreateRevenueEntryInput {
  @Field()
  month: string;

  @Field(() => Float, { nullable: true })
  adsense?: number;

  @Field(() => Float, { nullable: true })
  brandDeals?: number;

  @Field({ nullable: true })
  source?: string;
}
