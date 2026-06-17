import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateTemplateDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  header?: string;

  @IsString()
  body: string;

  @IsOptional()
  @IsString()
  footer?: string;

  @IsOptional()
  @IsArray()
  buttons?: any[];

  @IsOptional()
  @IsArray()
  variables?: string[];

  @IsOptional()
  @IsString()
  status?: string;
}
