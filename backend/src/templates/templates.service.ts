import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Template } from './template.entity';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
  constructor(@InjectRepository(Template) private repo: Repository<Template>) {}

  async findAll(userId: number) {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: number, userId: number) {
    const t = await this.repo.findOne({ where: { id, userId } });
    if (!t) throw new NotFoundException('Template not found');
    return t;
  }

  async create(dto: CreateTemplateDto, userId: number) {
    const t = this.repo.create({
      ...dto,
      buttons: dto.buttons ? JSON.stringify(dto.buttons) : undefined,
      variables: dto.variables ? JSON.stringify(dto.variables) : undefined,
      userId,
    });
    return this.repo.save(t);
  }

  async update(id: number, dto: UpdateTemplateDto, userId: number) {
    const t = await this.findOne(id, userId);
    if (dto.buttons !== undefined) (dto as any).buttons = JSON.stringify(dto.buttons);
    if (dto.variables !== undefined) (dto as any).variables = JSON.stringify(dto.variables);
    Object.assign(t, dto);
    return this.repo.save(t);
  }

  async remove(id: number, userId: number) {
    const t = await this.findOne(id, userId);
    await this.repo.remove(t);
    return { success: true };
  }
}
