import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { TemplatesModule } from './templates/templates.module';
import { ContactsModule } from './contacts/contacts.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { User } from './auth/user.entity';
import { Template } from './templates/template.entity';
import { ContactGroup } from './contacts/contact-group.entity';
import { Contact } from './contacts/contact.entity';
import { Campaign } from './campaigns/campaign.entity';
import { CampaignAnalytics } from './analytics/campaign-analytics.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'whatsapp_marketing.db',
      entities: [User, Template, ContactGroup, Contact, Campaign, CampaignAnalytics],
      synchronize: true,
    }),
    AuthModule,
    TemplatesModule,
    ContactsModule,
    CampaignsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
