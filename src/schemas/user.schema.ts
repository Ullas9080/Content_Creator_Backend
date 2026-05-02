import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column({ unique: true, nullable: true })
  googleId: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  displayName: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ nullable: true })
  youtubeChannelId: string;

  @Column({ nullable: true })
  youtubeChannelName: string;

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
