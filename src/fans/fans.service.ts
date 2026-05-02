import { Injectable } from '@nestjs/common';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fan } from '../schemas/fan.schema';
import { CreateFanInput } from '../graphql/inputs';

@Injectable()
export class FansService {
  constructor(@InjectRepository(Fan) private fanModel: Repository<Fan>) {}

  async findAll(): Promise<Fan[]> {
    return this.fanModel.find({ order: { engagementScore: 'DESC' } });
  }

  async create(input: CreateFanInput): Promise<Fan> {
    return this.fanModel.create(input);
  }

  async delete(id: string): Promise<boolean> {
    await this.fanModel.delete(id);
    return true;
  }

  async seed(): Promise<void> {
    const count = await this.fanModel.count();
    if (count > 0) return;
    await this.fanModel.save([
      { name: 'Sarah K.', handle: '@sarahk_creates', avatar: 'https://i.pravatar.cc/80?img=1', platform: 'youtube', tier: 'Super Fan', engagementScore: 98, totalLikes: 1200, comments: 342, shares: 89, country: '🇺🇸 USA', segment: 'Power User' },
      { name: 'Marcus J.', handle: '@marcusbuilds', avatar: 'https://i.pravatar.cc/80?img=3', platform: 'instagram', tier: 'Top Fan', engagementScore: 91, totalLikes: 847, comments: 201, shares: 54, country: '🇬🇧 UK', segment: 'Engaged' },
      { name: 'Priya M.', handle: '@priya_designs', avatar: 'https://i.pravatar.cc/80?img=9', platform: 'youtube', tier: 'Top Fan', engagementScore: 87, totalLikes: 712, comments: 178, shares: 41, country: '🇮🇳 India', segment: 'Engaged' },
      { name: 'Jordan T.', handle: '@jordantech_', avatar: 'https://i.pravatar.cc/80?img=11', platform: 'x', tier: 'Loyal Fan', engagementScore: 79, totalLikes: 509, comments: 134, shares: 67, country: '🇨🇦 Canada', segment: 'Casual' },
    ]);
    console.log('✅ Seeded default fans');
  }
}
