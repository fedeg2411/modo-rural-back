import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('role_limits')
export class RoleLimit {
  @PrimaryColumn({ type: 'text' })
  role: string;

  @Column({ type: 'integer', name: 'max_listings', nullable: true })
  maxListings: number | null;

  @Column({ type: 'integer', name: 'max_contact_requests', nullable: true })
  maxContactRequests: number | null;

  @Column({ type: 'integer', name: 'max_media_per_listing', nullable: true })
  maxMediaPerListing: number | null;

  @Column({ type: 'integer', name: 'max_ads_requests', default: 3 })
  maxAdsRequests: number;

  @Column({ type: 'integer', name: 'max_ads_active', default: 5 })
  maxAdsActive: number;

  @Column({ type: 'boolean', name: 'can_verify_listings', default: false })
  canVerifyListings: boolean;

  @Column({ type: 'boolean', name: 'whatsapp_listening', default: false })
  whatsappListening: boolean;

  @Column({ type: 'boolean', name: 'can_access_admin', default: false })
  canAccessAdmin: boolean;

  @Column({ type: 'text', name: 'icon_name', nullable: true })
  iconName: string | null;

  @Column({ type: 'text', name: 'primary_color', nullable: true })
  primaryColor: string | null;

  @Column({ type: 'text', name: 'bg_gradient', nullable: true })
  bgGradient: string | null;

  @Column({ type: 'text', name: 'border_color', nullable: true })
  borderColor: string | null;

  @Column({ type: 'integer', name: 'depth', default: 1 })
  depth: number;

  @Column({ type: 'numeric', name: 'price', nullable: true })
  price: number | null;
}
