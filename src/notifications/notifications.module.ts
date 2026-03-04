import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactRequest } from '../entities/contact-request.entity';
import { Message } from '../entities/message.entity';
import { Conversation } from '../entities/conversation.entity';
import { ConversationParticipant } from '../entities/conversation-participant.entity';
import { UserContact } from '../entities/user-contact.entity';
import { Listing } from '../entities/listing.entity';
import { Company } from '../entities/company.entity';
import { ListingFavorite } from '../entities/listing-favorite.entity';
import { ListingView } from '../entities/listing-view.entity';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContactRequest,
      Message,
      Conversation,
      ConversationParticipant,
      UserContact,
      Listing,
      Company,
      ListingFavorite,
      ListingView,
    ]),
  ],
  providers: [NotificationsService],
  controllers: [NotificationsController],
  exports: [NotificationsService],
})
export class NotificationsModule {}
