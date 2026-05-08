import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './user.schema';

@Entity('social_media')
export class SocialMedia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @ManyToOne(() => User, user => user.socialMedia, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Index()
  @Column()
  platform: 'youtube' | 'instagram' | 'x';

  @Column({ nullable: true })
  platformId: string; // e.g. youtubeChannelId or googleId

  @Index()
  @Column({ nullable: true })
  googleAccountId: string;

  @Index()
  @Column({ nullable: true })
  youtubeChannelId: string;

  @Column({ nullable: true })
  handle: string; // e.g. @username or channel name

  @Column({ nullable: true })
  displayName: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ nullable: true })
  subscriberCount: string;

  @Column({ nullable: true })
  viewCount: string;

  @Column({ nullable: true })
  videoCount: string;

  @Column({ nullable: true })
  accessToken: string;

  @Column({ nullable: true })
  refreshToken: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
