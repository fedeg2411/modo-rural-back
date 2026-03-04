import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Listing } from './listing.entity';

@Entity('contact_requests')
export class ContactRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'listing_id' })
  listingId: string;

  @ManyToOne(() => Listing, (listing) => listing.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'listing_id' })
  listing?: Listing;

  @Column({ type: 'uuid', name: 'requester_user_id', nullable: true })
  requesterUserId?: string | null;

  @Column({ type: 'text', name: 'requester_name', nullable: true })
  requesterName?: string | null;

  @Column({ type: 'text', name: 'requester_phone' })
  requesterPhone: string;

  @Column({ type: 'text', nullable: true })
  message?: string | null;

  @Column({ type: 'text', default: 'pending' })
  status: 'pending' | 'accepted' | 'rejected';

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'uuid', name: 'acted_by_user_id', nullable: true })
  actedByUserId?: string | null;

  @Column({ type: 'timestamptz', name: 'acted_at', nullable: true })
  actedAt?: Date | null;

  @Column({ type: 'timestamptz', name: 'reminder_sent_at', nullable: true })
  reminderSentAt?: Date | null;
}
