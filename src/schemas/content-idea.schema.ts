import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('content_ideas')
export class ContentIdea {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  reason: string;

  @Column('simple-array')
  platforms: string[];

  @Column({ nullable: true })
  predictedReach: string;

  @Column({ nullable: true })
  format: string;

  @Column()
  trendMatch: number;

  @Column({ nullable: true })
  bestTime: string;

  @Column({ nullable: true })
  audienceType: string;

  @Column({ nullable: true })
  contentType: string;

  @Column()
  engagementScore: number;

  @Column('simple-array')
  tags: string[];

  @Column({ type: 'text', nullable: true })
  generatedScript: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
