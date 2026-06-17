import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  name: string;

  @IsNumber()
  templateId: number;

  @IsNumber()
  groupId: number;

  @IsOptional()
  @IsDateString()
  scheduledAt?: Date;
}
