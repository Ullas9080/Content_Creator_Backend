import { Module } from '@nestjs/common';
import {  TypeOrmModule  } from '@nestjs/typeorm';
import { RevenueService } from './revenue.service';
import { RevenueResolver } from './revenue.resolver';
import { RevenueEntry } from '../schemas/revenue-entry.schema';

@Module({
  imports: [TypeOrmModule.forFeature([RevenueEntry])],
  providers: [RevenueService, RevenueResolver],
  exports: [RevenueService],
})
export class RevenueModule {}
