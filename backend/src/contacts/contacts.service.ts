import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactGroup } from './contact-group.entity';
import { Contact } from './contact.entity';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(ContactGroup) private groupRepo: Repository<ContactGroup>,
    @InjectRepository(Contact) private contactRepo: Repository<Contact>,
  ) {}

  async findAllGroups(userId: number) {
    const groups = await this.groupRepo.find({ where: { userId }, relations: { contacts: true }, order: { createdAt: 'DESC' } });
    return groups.map(g => ({ ...g, contactCount: g.contacts?.length || 0 }));
  }

  async findOneGroup(id: number, userId: number) {
    const g = await this.groupRepo.findOne({ where: { id, userId }, relations: { contacts: true } });
    if (!g) throw new NotFoundException('Group not found');
    return g;
  }

  async createGroup(dto: CreateGroupDto, userId: number) {
    const g = this.groupRepo.create({ ...dto, userId });
    return this.groupRepo.save(g);
  }

  async updateGroup(id: number, dto: Partial<CreateGroupDto>, userId: number) {
    const g = await this.findOneGroup(id, userId);
    Object.assign(g, dto);
    return this.groupRepo.save(g);
  }

  async removeGroup(id: number, userId: number) {
    const g = await this.findOneGroup(id, userId);
    await this.groupRepo.remove(g);
    return { success: true };
  }

  async findContacts(groupId: number, userId: number) {
    await this.findOneGroup(groupId, userId);
    return this.contactRepo.find({ where: { groupId }, order: { createdAt: 'DESC' } });
  }

  async createContact(groupId: number, dto: CreateContactDto, userId: number) {
    await this.findOneGroup(groupId, userId);
    const c = this.contactRepo.create({
      ...dto,
      tags: dto.tags ? JSON.stringify(dto.tags) : undefined,
      groupId,
    });
    return this.contactRepo.save(c);
  }

  async updateContact(id: number, groupId: number, dto: UpdateContactDto, userId: number) {
    await this.findOneGroup(groupId, userId);
    const c = await this.contactRepo.findOne({ where: { id, groupId } });
    if (!c) throw new NotFoundException('Contact not found');
    if (dto.tags !== undefined) (dto as any).tags = JSON.stringify(dto.tags);
    Object.assign(c, dto);
    return this.contactRepo.save(c);
  }

  async removeContact(id: number, groupId: number, userId: number) {
    await this.findOneGroup(groupId, userId);
    const c = await this.contactRepo.findOne({ where: { id, groupId } });
    if (!c) throw new NotFoundException('Contact not found');
    await this.contactRepo.remove(c);
    return { success: true };
  }
}
