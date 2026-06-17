import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactsController } from './contacts.controller';
import { ContactsService } from './contacts.service';
import { ContactGroup } from './contact-group.entity';
import { Contact } from './contact.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContactGroup, Contact])],
  controllers: [ContactsController],
  providers: [ContactsService],
  exports: [ContactsService],
})
export class ContactsModule {}
