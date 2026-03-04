import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Conversation } from '../entities/conversation.entity';
import { ConversationParticipant } from '../entities/conversation-participant.entity';
import { Message } from '../entities/message.entity';
import {
  AddParticipantDto,
  CreateConversationDto,
  CreateMessageDto,
} from './dto/create-conversation.dto';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private readonly convRepo: Repository<Conversation>,
    @InjectRepository(ConversationParticipant)
    private readonly partRepo: Repository<ConversationParticipant>,
    @InjectRepository(Message) private readonly msgRepo: Repository<Message>,
    private readonly dataSource: DataSource,
  ) {}

  async createGroup(dto: CreateConversationDto, creatorId: string) {
    const conv = await this.convRepo.save(
      this.convRepo.create({ type: 'group', listingId: dto.listingId ?? null }),
    );
    const participants = Array.from(
      new Set([creatorId, ...dto.participantIds]),
    );
    await this.partRepo.save(
      participants.map((userId) =>
        this.partRepo.create({ conversationId: conv.id, userId }),
      ),
    );
    return this.getConversation(conv.id, creatorId);
  }

  async ensureDm(userA: string, userB: string, listingId?: string) {
    try {
      const result = await this.dataSource.query(
        'select public.ensure_dm_conversation($1::uuid, $2::uuid) as id',
        [userA, userB],
      );
      const rawId = result?.[0]?.id as any;
      const id =
        typeof rawId === 'string'
          ? rawId
          : (rawId?.conversationId ?? rawId?.id ?? null);
      if (!id) {
        throw new NotFoundException('Conversación no encontrada');
      }
      if (listingId) await this.setListingIfEmpty(id, listingId);
      return { conversationId: id };
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      const isMutualContacts =
        msg.includes('mutual contacts') ||
        msg.includes('not mutually connected');
      if (!isMutualContacts) {
        throw err;
      }
      // fallback: create DM without requiring mutual contacts
      const existing = await this.findDmBetween(userA, userB);
      if (existing) {
        if (listingId) await this.setListingIfEmpty(existing, listingId);
        return { conversationId: existing };
      }
      const conv = await this.convRepo.save(
        this.convRepo.create({ type: 'dm', listingId: listingId ?? null }),
      );
      await this.partRepo.save([
        this.partRepo.create({ conversationId: conv.id, userId: userA }),
        this.partRepo.create({ conversationId: conv.id, userId: userB }),
      ]);
      return { conversationId: conv.id };
    }
  }

  private async findDmBetween(
    userA: string,
    userB: string,
  ): Promise<string | null> {
    const row = await this.convRepo
      .createQueryBuilder('c')
      .innerJoin(
        ConversationParticipant,
        'p1',
        'p1.conversationId = c.id AND p1.userId = :userA',
        { userA },
      )
      .innerJoin(
        ConversationParticipant,
        'p2',
        'p2.conversationId = c.id AND p2.userId = :userB',
        { userB },
      )
      .where('c.type = :type', { type: 'dm' })
      .select('c.id', 'id')
      .getRawOne<{ id: string }>();
    return row?.id ?? null;
  }

  private async setListingIfEmpty(conversationId: string, listingId: string) {
    const conv = await this.convRepo.findOne({ where: { id: conversationId } });
    if (conv && !conv.listingId) {
      conv.listingId = listingId;
      await this.convRepo.save(conv);
    }
  }

  async getConversation(conversationId: string, requesterId: string) {
    await this.ensureParticipant(conversationId, requesterId);
    const [conversation, participants] = await Promise.all([
      this.convRepo.findOne({ where: { id: conversationId } }),
      this.partRepo.find({ where: { conversationId } }),
    ]);
    if (!conversation)
      throw new NotFoundException('Conversación no encontrada');
    return { ...conversation, participants };
  }

  async ensureParticipant(conversationId: string, userId: string) {
    const p = await this.partRepo.findOne({
      where: { conversationId, userId },
    });
    if (!p)
      throw new ForbiddenException('No eres participante de esta conversación');
  }

  async addParticipant(
    conversationId: string,
    dto: AddParticipantDto,
    actorId: string,
  ) {
    await this.ensureParticipant(conversationId, actorId);
    const entity = this.partRepo.create({ conversationId, userId: dto.userId });
    await this.partRepo.save(entity);
    return { ok: true };
  }

  async removeParticipant(
    conversationId: string,
    userId: string,
    actorId: string,
  ) {
    // allow actor if removing self or is a participant (basic check)
    await this.ensureParticipant(conversationId, actorId);
    await this.partRepo.delete({ conversationId, userId });
    return { ok: true };
  }

  async listForUser(userId: string, page = 1, limit = 20) {
    // Query conversations directly, joining participants filtered by userId, to avoid DISTINCT alias issues
    const qb = this.convRepo
      .createQueryBuilder('c')
      .innerJoin(
        ConversationParticipant,
        'p',
        'p.conversationId = c.id AND p.userId = :userId',
        { userId },
      )
      .orderBy('c.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async createMessage(
    conversationId: string,
    senderId: string,
    dto: CreateMessageDto,
  ) {
    await this.ensureParticipant(conversationId, senderId);
    const msg = this.msgRepo.create({
      conversationId,
      senderUserId: senderId,
      body: dto.body ?? null,
      attachments: dto.attachments ?? null,
    });
    return this.msgRepo.save(msg);
  }

  async listMessages(
    conversationId: string,
    requesterId: string,
    page = 1,
    limit = 50,
  ) {
    await this.ensureParticipant(conversationId, requesterId);
    const [items, total] = await this.msgRepo
      .createQueryBuilder('m')
      .where('m.conversationId = :conversationId', { conversationId })
      .orderBy('m.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return { items, total, page, limit };
  }

  async getMessage(id: string, requesterId: string) {
    const msg = await this.msgRepo.findOne({ where: { id } });
    if (!msg) throw new NotFoundException('Mensaje no encontrado');
    await this.ensureParticipant(msg.conversationId, requesterId);
    return msg;
  }
}
