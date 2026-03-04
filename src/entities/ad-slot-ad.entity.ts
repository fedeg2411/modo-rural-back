import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface AdSlotAdTabConfig {
  tab_key: string;
  image_url: string;
  image_path?: string; // Storage path for cleanup
  click_url?: string | null;
}

@Entity('ad_slot_ads')
export class AdSlotAd {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', name: 'slot_key' })
  slotKey: string;

  @Column({ type: 'uuid', name: 'requester_user_id', nullable: true })
  requesterUserId: string | null;

  @Column({ type: 'uuid', name: 'company_id', nullable: true })
  companyId: string | null;

  @Column({ type: 'uuid', name: 'listing_id', nullable: true })
  listingId: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  tabs: AdSlotAdTabConfig[];

  @Column({ type: 'int', name: 'duration_ms', default: 5000 })
  durationMs: number;

  @Column({ type: 'int', name: 'view_probability', default: 100 })
  viewProbability: number;

  @Column({ type: 'text', name: 'status', default: 'pending' })
  status: 'pending' | 'accepted' | 'rejected';

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'bigint', name: 'impressions_count', default: 0 })
  impressionsCount: string;

  @Column({ type: 'bigint', name: 'clicks_count', default: 0 })
  clicksCount: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
