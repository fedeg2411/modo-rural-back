import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('user_contacts')
export class UserContact {
  @PrimaryColumn('uuid', { name: 'owner_user_id' })
  ownerUserId: string;

  @PrimaryColumn('uuid', { name: 'contact_user_id' })
  contactUserId: string;

  @Column({ type: 'jsonb', nullable: true })
  labels?: any;

  @Column({ type: 'boolean', name: 'is_blocked', default: false })
  isBlocked: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
