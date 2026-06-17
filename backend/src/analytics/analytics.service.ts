import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CampaignAnalytics } from './campaign-analytics.entity';

@Injectable()
export class AnalyticsService {
  constructor(@InjectRepository(CampaignAnalytics) private repo: Repository<CampaignAnalytics>) {}

  async findByCampaign(campaignId: number) {
    return this.repo.findOne({ where: { campaignId } });
  }

  async createOrUpdate(campaignId: number, data: { sent: number; delivered: number; read: number; replied: number; clicked: number }) {
    let a = await this.repo.findOne({ where: { campaignId } });
    if (!a) {
      a = this.repo.create({ campaignId, ...data });
    } else {
      Object.assign(a, data);
    }
    return this.repo.save(a);
  }

  async findAll() {
    return this.repo.find({ order: { updatedAt: 'DESC' } });
  }

  async getSummary() {
    const all = await this.repo.find();
    return {
      totalSent: all.reduce((s, a) => s + a.sent, 0),
      totalDelivered: all.reduce((s, a) => s + a.delivered, 0),
      totalRead: all.reduce((s, a) => s + a.read, 0),
      totalReplied: all.reduce((s, a) => s + a.replied, 0),
      totalClicked: all.reduce((s, a) => s + a.clicked, 0),
    };
  }
}
