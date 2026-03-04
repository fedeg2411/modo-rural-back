import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export type BannerSize = 'ancho' | 'corto' | 'mobile';

@Entity('banners')
export class Banner {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  url: string;

  // DB type is custom enum banner_size; mapping here with enumName
  @Column({
    type: 'enum',
    enum: ['ancho', 'corto', 'mobile'],
    enumName: 'banner_size',
  })
  size: BannerSize;

  @Column({ type: 'int', name: 'duration_ms', default: 5000 })
  durationMs: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
