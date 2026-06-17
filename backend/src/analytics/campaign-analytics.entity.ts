import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('campaign_analytics')
export class CampaignAnalytics {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  campaignId: number;

  @Column({ default: 0 })
  sent: number;

  @Column({ default: 0 })
  delivered: number;

  @Column({ default: 0 })
  read: number;

  @Column({ default: 0 })
  replied: number;

  @Column({ default: 0 })
  clicked: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
