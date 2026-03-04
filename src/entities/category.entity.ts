import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ListingCategory } from './listing-category.entity';

@Entity('categories')
@Index(['parentId', 'slug'], { unique: true })
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true, name: 'parent_id' })
  @Index()
  parentId: string;

  @Column({ type: 'text' })
  @Index()
  slug: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'int', default: 0 })
  depth: number;

  @Column({ type: 'text', nullable: true, name: 'icon_url' })
  iconUrl: string | null;

  // Relación auto-referencial
  @ManyToOne(() => Category, (category) => category.children, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Category;

  @OneToMany(() => Category, (category) => category.parent)
  children: Category[];

  // Relación con listings (N:M)
  @OneToMany(() => ListingCategory, (lc) => lc.category)
  listingCategories: ListingCategory[];
}
