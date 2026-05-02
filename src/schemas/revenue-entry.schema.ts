import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('revenue_entries')
export class RevenueEntry {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column()
  month: string;

  @Column('float', { default: 0 })
  adsense: number;

  @Column('float', { default: 0 })
  brandDeals: number;

  @Column('float', { default: 0 })
  total: number;

  @Column({ nullable: true })
  source: string;

  @Column({ default: 'completed' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
