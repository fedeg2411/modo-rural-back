import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserContact } from '../entities/user-contact.entity';
import { UserContactsService } from './user-contacts.service';
import { UserContactsController } from './user-contacts.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UserContact])],
  controllers: [UserContactsController],
  providers: [UserContactsService],
  exports: [UserContactsService],
})
export class UserContactsModule {}
