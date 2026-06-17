import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign } from './campaign.entity';
import { ContactsService } from '../contacts/contacts.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(Campaign) private repo: Repository<Campaign>,
    private contactsService: ContactsService,
    private analyticsService: AnalyticsService,
  ) {}

  async findAll(userId: number) {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: number, userId: number) {
    const c = await this.repo.findOne({ where: { id, userId } });
    if (!c) throw new NotFoundException('Campaign not found');
    return c;
  }

  async create(dto: CreateCampaignDto, userId: number) {
    const contacts = await this.contactsService.findContacts(dto.groupId, userId);
    const c = this.repo.create({ ...dto, userId, totalContacts: contacts.length, status: 'draft' });
    return this.repo.save(c);
  }

  async update(id: number, dto: UpdateCampaignDto, userId: number) {
    const c = await this.findOne(id, userId);
    Object.assign(c, dto);
    return this.repo.save(c);
  }

  async remove(id: number, userId: number) {
    const c = await this.findOne(id, userId);
    await this.repo.remove(c);
    return { success: true };
  }

  async launch(id: number, userId: number) {
    const c = await this.findOne(id, userId);
    c.status = 'running';
    await this.repo.save(c);
    const contacts = await this.contactsService.findContacts(c.groupId, userId);
    const sent = contacts.length;
    const delivered = Math.floor(sent * (0.85 + Math.random() * 0.1));
    const read = Math.floor(delivered * (0.5 + Math.random() * 0.3));
    const replied = Math.floor(read * (0.1 + Math.random() * 0.15));
    const clicked = Math.floor(read * (0.15 + Math.random() * 0.2));
    await this.analyticsService.createOrUpdate(id, { sent, delivered, read, replied, clicked });
    c.status = 'completed';
    c.totalContacts = sent;
    return this.repo.save(c);
  }
}
