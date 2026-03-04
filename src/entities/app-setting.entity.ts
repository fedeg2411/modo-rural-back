import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('app_settings')
export class AppSetting {
  @PrimaryColumn('text', { name: 'key' })
  key: string;

  @Column({ type: 'text' })
  value: string;
}
