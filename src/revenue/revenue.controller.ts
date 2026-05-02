import { Controller, Get } from '@nestjs/common';
import { RevenueService } from './revenue.service';

@Controller('revenue')
export class RevenueController {
  constructor(private readonly revenueService: RevenueService) {}

  // REST fallback — primary API is GraphQL
  @Get('all')
  async getAll() {
    return this.revenueService.findAll();
  }
}
