import { AuthGuard } from '@nestjs/passport';
import { UseGuards, Controller, Get } from '@nestjs/common';
import { RevenueService } from './revenue.service';

@Controller('revenue')
@UseGuards(AuthGuard('jwt'))
export class RevenueController {
  constructor(private readonly revenueService: RevenueService) {}

  // REST fallback — primary API is GraphQL
  @Get('all')
  async getAll() {
    return this.revenueService.findAll();
  }
}


