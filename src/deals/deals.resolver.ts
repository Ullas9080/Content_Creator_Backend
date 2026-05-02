import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { DealsService } from './deals.service';
import { DealType } from '../graphql/types';
import { CreateDealInput, UpdateDealStatusInput } from '../graphql/inputs';
import { Deal } from '../schemas/deal.schema';
import { NotFoundException } from '@nestjs/common';

@Resolver()
export class DealsResolver {
  constructor(private readonly dealsService: DealsService) {}

  private mapDeal(d: Deal): DealType {
    return {
      _id: d._id.toString(),
      brand: d.brand,
      amount: d.amount,
      status: d.status,
      platform: d.platform ?? undefined,
      deliverable: d.deliverable ?? undefined,
      dueDate: d.dueDate ?? undefined,
      contactEmail: d.contactEmail ?? undefined,
      notes: d.notes ?? undefined,
      logo: d.logo ?? undefined,
      createdAt: d.createdAt ? d.createdAt.toISOString() : undefined,
    };
  }

  @Query(() => [DealType], { description: 'Get all brand deals' })
  async deals(): Promise<DealType[]> {
    const deals = await this.dealsService.findAll();
    return deals.map((d) => this.mapDeal(d));
  }

  @Query(() => DealType, { nullable: true })
  async deal(@Args('id', { type: () => ID }) id: string): Promise<DealType | null> {
    const d = await this.dealsService.findOne(id);
    return d ? this.mapDeal(d) : null;
  }

  @Mutation(() => DealType, { description: 'Create a new brand deal' })
  async createDeal(@Args('input') input: CreateDealInput): Promise<DealType> {
    const d = await this.dealsService.create(input);
    return this.mapDeal(d);
  }

  @Mutation(() => DealType, { description: 'Update deal status (pending_payment, completed, etc.)' })
  async updateDealStatus(@Args('input') input: UpdateDealStatusInput): Promise<DealType> {
    const d = await this.dealsService.updateStatus(input.id, input.status);
    if (!d) {
      throw new NotFoundException(`Deal with ID ${input.id} not found`);
    }
    return this.mapDeal(d);
  }

  @Mutation(() => Boolean, { description: 'Delete a deal' })
  async deleteDeal(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.dealsService.delete(id);
  }
}
