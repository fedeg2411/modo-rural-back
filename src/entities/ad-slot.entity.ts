import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface AdSlotTabConfig {
  key: string;
  label: string;
  width_pct?: number;
  height_pct?: number;
  order?: number;
}

@Entity('ad_slots')
export class AdSlot {
  @PrimaryColumn({ type: 'text' })
  key: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'text', name: 'ad_ubication', default: 'ad_slot' })
  adUbication: 'ad_slot' | 'card';

  @Column({ type: 'int', name: 'duration_ms', default: 5000 })
  durationMs: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
