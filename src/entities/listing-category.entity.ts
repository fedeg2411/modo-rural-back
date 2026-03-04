import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Listing } from './listing.entity';
import { Category } from './category.entity';

@Entity('listing_categories')
export class ListingCategory {
  @PrimaryColumn({ type: 'uuid', name: 'listing_id' })
  listingId: string;

  @PrimaryColumn({ type: 'uuid', name: 'category_id' })
  categoryId: string;

  // Relaciones
  @ManyToOne(() => Listing, (listing) => listing.listingCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'listing_id' })
  listing: Listing;

  @ManyToOne(() => Category, (category) => category.listingCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;
}
