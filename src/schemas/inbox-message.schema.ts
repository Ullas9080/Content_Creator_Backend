import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('inbox_messages')
export class InboxMessage {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column({
    type: 'text',
  })
  from: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  avatar?: string;

  @Column({
    type: 'text',
    default: 'email',
  })
  platform: string;

  @Column({
    type: 'text',
    default: 'comment',
  })
  type: string;

  @Column({
    type: 'text',
  })
  message: string;

  @Column({
    default: false,
  })
  read: boolean;

  @Column({
    type: 'text',
    nullable: true,
  })
  tag?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}