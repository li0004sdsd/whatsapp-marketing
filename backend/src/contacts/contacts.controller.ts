import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ContactsService } from './contacts.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactsController {
  constructor(private service: ContactsService) {}

  @Get('groups')
  findAllGroups(@Request() req) {
    return this.service.findAllGroups(req.user.id);
  }

  @Get('groups/:id')
  findOneGroup(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.findOneGroup(id, req.user.id);
  }

  @Post('groups')
  createGroup(@Body() dto: CreateGroupDto, @Request() req) {
    return this.service.createGroup(dto, req.user.id);
  }

  @Put('groups/:id')
  updateGroup(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateGroupDto, @Request() req) {
    return this.service.updateGroup(id, dto, req.user.id);
  }

  @Delete('groups/:id')
  removeGroup(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.removeGroup(id, req.user.id);
  }

  @Get('groups/:groupId/contacts')
  findContacts(@Param('groupId', ParseIntPipe) groupId: number, @Request() req) {
    return this.service.findContacts(groupId, req.user.id);
  }

  @Post('groups/:groupId/contacts')
  createContact(@Param('groupId', ParseIntPipe) groupId: number, @Body() dto: CreateContactDto, @Request() req) {
    return this.service.createContact(groupId, dto, req.user.id);
  }

  @Put('groups/:groupId/contacts/:id')
  updateContact(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateContactDto,
    @Request() req,
  ) {
    return this.service.updateContact(id, groupId, dto, req.user.id);
  }

  @Delete('groups/:groupId/contacts/:id')
  removeContact(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
  ) {
    return this.service.removeContact(id, groupId, req.user.id);
  }
}
