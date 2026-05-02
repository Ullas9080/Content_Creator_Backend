import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('fans')
export class Fan {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  handle: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ default: 'youtube' })
  platform: string;

  @Column({ default: 'bronze' })
  tier: string;

  @Column({ default: 0 })
  engagementScore: number;

  @Column({ default: 0 })
  totalLikes: number;

  @Column({ default: 0 })
  comments: number;

  @Column({ default: 0 })
  shares: number;

  @Column({ nullable: true })
  country: string;

  @Column({ default: 'casual' })
  segment: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
