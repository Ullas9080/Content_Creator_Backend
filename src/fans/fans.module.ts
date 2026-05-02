import { Module } from '@nestjs/common';
import {  TypeOrmModule  } from '@nestjs/typeorm';
import { FansService } from './fans.service';
import { FansResolver } from './fans.resolver';
import { Fan } from '../schemas/fan.schema';

@Module({
  imports: [TypeOrmModule.forFeature([Fan])],
  providers: [FansService, FansResolver],
  exports: [FansService],
})
export class FansModule {}
