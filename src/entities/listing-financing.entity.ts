import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Listing } from './listing.entity';

@Entity('listing_financing')
export class ListingFinancing {
  @PrimaryColumn({ type: 'uuid', name: 'listing_id' })
  listingId: string;

  @Column({ type: 'text', nullable: true, name: 'term' })
  term: string;

  @Column({ type: 'int', nullable: true, name: 'financing_months' })
  financingMonths: number;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    name: 'down_payment_percent',
  })
  downPaymentPercent: number;

  @Column({ type: 'boolean', nullable: true, name: 'bank_financing' })
  bankFinancing: boolean;

  @Column({ type: 'boolean', nullable: true, name: 'pledge_loan' })
  pledgeLoan: boolean;

  @Column({ type: 'boolean', nullable: true, name: 'leasing_companies' })
  leasingCompanies: boolean;

  @Column({ type: 'boolean', nullable: true, name: 'accept_trade_in' })
  acceptTradeIn: boolean;

  @Column({ type: 'boolean', nullable: true, name: 'immediate_delivery' })
  immediateDelivery: boolean;

  @Column({
    type: 'boolean',
    nullable: true,
    name: 'shipping_included_nationwide',
  })
  shippingIncludedNationwide: boolean;

  @Column({ type: 'int', nullable: true, name: 'shipping_included_km' })
  shippingIncludedKm: number;

  // Relación
  @OneToOne(() => Listing, (listing) => listing.financing, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'listing_id' })
  listing: Listing;
}
