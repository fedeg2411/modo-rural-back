import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { ListingCategory } from './listing-category.entity';
import { ListingMedia } from './listing-media.entity';
import { ListingPrice } from './listing-price.entity';
import { ListingFinancing } from './listing-financing.entity';
import { Lead } from './lead.entity';
import { ListingFavorite } from './listing-favorite.entity';
import { ListingView } from './listing-view.entity';

@Entity('listings')
export class Listing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'company_id', nullable: true })
  companyId: string | null;

  @Column({ type: 'uuid', nullable: true, name: 'user_id' })
  userId: string;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', nullable: true })
  year: number;

  @Column({ type: 'int', nullable: true })
  hours: number;

  @Column({ type: 'text', nullable: true })
  condition: string; // 'Nuevo' | 'Usado'

  @Column({ type: 'text', nullable: true, name: 'location_city' })
  locationCity: string;

  @Column({ type: 'text', nullable: true, name: 'location_province' })
  locationProvince: string;

  @Column({
    type: 'char',
    length: 2,
    default: 'UY',
    name: 'location_country_code',
  })
  locationCountryCode: string;

  @Column({ type: 'boolean', default: false, name: 'is_verified' })
  isVerified: boolean;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  @Index()
  isActive: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_approved' })
  @Index()
  isApproved: boolean;

  @Column({ type: 'text', nullable: true, name: 'whatsapp_number' })
  whatsappNumber: string | null;

  @Column({ type: 'int', default: 0 })
  views: number;

  @Column({ type: 'int', default: 0 })
  clicks: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  // Relaciones
  @ManyToOne(() => Company, (company) => company.listings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => User, (user) => user.listings, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => ListingCategory, (lc) => lc.listing)
  listingCategories: ListingCategory[];

  @OneToMany(() => ListingMedia, (media) => media.listing)
  media: ListingMedia[];

  @OneToMany(() => ListingPrice, (price) => price.listing)
  prices: ListingPrice[];

  @OneToOne(() => ListingFinancing, (financing) => financing.listing)
  financing: ListingFinancing;

  @OneToMany(() => ListingFavorite, (fav) => fav.listing)
  listingFavorites: ListingFavorite[];

  @OneToMany(() => ListingView, (view) => view.listing)
  listingViews: ListingView[];

  @OneToMany(() => Lead, (lead) => lead.listing)
  leads: Lead[];
}
