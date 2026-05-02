import { Injectable } from '@nestjs/common';
import {  InjectRepository  } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RevenueEntry } from '../schemas/revenue-entry.schema';
import { CreateRevenueEntryInput } from '../graphql/inputs';

@Injectable()
export class RevenueService {
  constructor(
    @InjectRepository(RevenueEntry) private revenueModel: Repository<RevenueEntry>,
  ) {}

  async findAll(): Promise<RevenueEntry[]> {
    return this.revenueModel.find({ order: { createdAt: 'ASC' } });
  }

  async create(input: CreateRevenueEntryInput): Promise<RevenueEntry> {
    const adsense = input.adsense ?? 0;
    const brandDeals = input.brandDeals ?? 0;
    return this.revenueModel.create({
      ...input,
      adsense,
      brandDeals,
      total: adsense + brandDeals,
    });
  }

  async totalPending(): Promise<number> {
    const deals = await this.revenueModel.find({ where: { status: 'pending' } });
    return deals.reduce((sum, d) => sum + d.total, 0);
  }

  async seed(): Promise<void> {
    const count = await this.revenueModel.count();
    if (count > 0) return;
    await this.revenueModel.save([
      { month: 'Jan', adsense: 6200, brandDeals: 5800, total: 12000, status: 'completed' },
      { month: 'Feb', adsense: 7400, brandDeals: 11600, total: 19000, status: 'completed' },
      { month: 'Mar', adsense: 6800, brandDeals: 8200, total: 15000, status: 'completed' },
      { month: 'Apr', adsense: 9200, brandDeals: 12800, total: 22000, status: 'completed' },
      { month: 'May', adsense: 11000, brandDeals: 17000, total: 28000, status: 'completed' },
      { month: 'Jun', adsense: 10200, brandDeals: 13800, total: 24000, status: 'completed' },
      { month: 'Jul', adsense: 13500, brandDeals: 18500, total: 32000, status: 'pending' },
    ]);
    console.log('✅ Seeded revenue entries');
  }
}
