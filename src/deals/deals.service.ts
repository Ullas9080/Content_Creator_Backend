import { Injectable } from '@nestjs/common';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Deal } from '../schemas/deal.schema';
import { CreateDealInput } from '../graphql/inputs';

@Injectable()
export class DealsService {
  constructor(@InjectRepository(Deal) private dealModel: Repository<Deal>) {}

  async findAll(): Promise<Deal[]> {
    return this.dealModel.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<any> {
    return this.dealModel.findOneBy({ _id: id });
  }

  async create(input: CreateDealInput): Promise<Deal> {
    return this.dealModel.create({ ...input, status: 'new_request' });
  }

  async updateStatus(id: string, status: string): Promise<any> {
    await this.dealModel.update(id, { status });
    return this.dealModel.findOneBy({ _id: id });
  }

  async delete(id: string): Promise<boolean> {
    await this.dealModel.delete(id);
    return true;
  }

  async seed(): Promise<void> {
    const count = await this.dealModel.count();
    if (count > 0) return;
    await this.dealModel.save([
      { brand: 'TechNova', logo: 'TN', amount: 4500, status: 'pending_payment', platform: 'YouTube', deliverable: '1x Integration Video', dueDate: 'May 10, 2026', contactEmail: 'partnerships@technova.io', notes: 'Invoice sent. Awaiting NET-30.' },
      { brand: 'EcoStyle', logo: 'ES', amount: 2000, status: 'action_needed', platform: 'Instagram', deliverable: '3x Story Posts + 1x Reel', dueDate: 'May 2, 2026', contactEmail: 'collab@ecostyle.co', notes: 'Draft due tomorrow.' },
      { brand: 'SneakerHead Co.', logo: 'SN', amount: 7500, status: 'new_request', platform: 'YouTube + Instagram', deliverable: '2x Sponsored Reels', dueDate: 'May 20, 2026', contactEmail: 'media@sneakerhead.co', notes: 'New inquiry via email.' },
      { brand: 'GameStream', logo: 'GS', amount: 8000, status: 'completed', platform: 'YouTube', deliverable: '1x Sponsorship Segment', dueDate: 'Apr 1, 2026', contactEmail: 'sponsors@gamestream.gg', notes: 'Completed. Payment received.' },
      { brand: 'HealthKit Pro', logo: 'HK', amount: 3200, status: 'in_review', platform: 'Instagram', deliverable: '2x Feed Posts', dueDate: 'May 15, 2026', contactEmail: 'brand@healthkitpro.com', notes: 'Contract under review.' },
    ]);
    console.log('✅ Seeded default deals');
  }
}
