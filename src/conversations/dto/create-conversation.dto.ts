import {
  IsArray,
  ArrayNotEmpty,
  IsUUID,
  IsOptional,
  IsIn,
} from 'class-validator';

export class CreateConversationDto {
  @IsIn(['group'])
  type: 'group' = 'group';

  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  participantIds: string[];

  @IsOptional()
  @IsUUID()
  listingId?: string;
}

export class EnsureDmDto {
  @IsUUID()
  otherUserId: string;

  @IsOptional()
  @IsUUID()
  listingId?: string;
}

export class AddParticipantDto {
  @IsUUID()
  userId: string;
}

export class CreateMessageDto {
  @IsOptional()
  body?: string;

  @IsOptional()
  attachments?: any[];
}
