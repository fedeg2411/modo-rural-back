import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('conversations')
export class Conversation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  type: 'dm' | 'group';

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  // Relaciones se consultan por repos separados para evitar ciclos de import

  @Column({ type: 'uuid', name: 'listing_id', nullable: true })
  listingId?: string | null;
}
