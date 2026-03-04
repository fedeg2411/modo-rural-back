import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Listing } from './listing.entity';

@Entity('listing_views')
export class ListingView {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'uuid', name: 'listing_id' })
  @Index()
  listingId: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'viewed_at' })
  @Index()
  viewedAt: Date;

  // Relaciones
  @ManyToOne(() => Listing, (listing) => listing.listingViews, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'listing_id' })
  listing: Listing;
}
