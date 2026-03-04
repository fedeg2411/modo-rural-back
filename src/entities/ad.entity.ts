import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';

@Entity('ads')
@Index('ads_slot_active_idx', ['slotKey', 'isActive'])
export class Ad {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true, name: 'company_id' })
  companyId: string | null;

  @Column({ type: 'text', nullable: true })
  title: string | null;

  @Column({ type: 'text', name: 'slot_key' })
  slotKey: string;

  @Column({ type: 'text', name: 'tab_key', default: 'full' })
  tabKey: string;

  @Column({ type: 'text' })
  type: 'image' | 'html' | 'native';

  @Column({ type: 'text', nullable: true, name: 'image_url' })
  imageUrl: string | null;

  @Column({ type: 'text', nullable: true, name: 'click_url' })
  clickUrl: string | null;

  @Column({ type: 'text', nullable: true, name: 'html_content' })
  htmlContent: string | null;

  @Column({ type: 'jsonb', nullable: true, name: 'native_payload' })
  nativePayload: Record<string, any> | null;

  @Column({ type: 'int', default: 5000, name: 'duration_ms' })
  durationMs: number;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive: boolean;

  @Column({
    type: 'text',
    default: 'pending',
    name: 'status',
  })
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'paused' | 'expired';

  @Column({ type: 'timestamptz', nullable: true, name: 'start_at' })
  startAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'end_at' })
  endAt: Date | null;

  @Column({ type: 'int', default: 0, name: 'order_index' })
  orderIndex: number;

  @Column({ type: 'uuid', nullable: true, name: 'owner_user_id' })
  ownerUserId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'reviewed_by_user_id' })
  reviewedByUserId: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'reviewed_at' })
  reviewedAt: Date | null;

  @Column({ type: 'text', nullable: true, name: 'review_notes' })
  reviewNotes: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => Company, (company) => company.listings, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'company_id' })
  company?: Company | null;
}
