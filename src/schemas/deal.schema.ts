import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('deals')
export class Deal {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column()
  brand: string;

  @Column('float')
  amount: number;

  @Column({ default: 'pending' })
  status: string;

  @Column({ nullable: true })
  platform: string;

  @Column({ nullable: true })
  deliverable: string;

  @Column({ nullable: true })
  dueDate: string;

  @Column({ nullable: true })
  contactEmail: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ nullable: true })
  logo: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
