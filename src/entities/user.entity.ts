import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  ManyToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Listing } from './listing.entity';
import { Lead } from './lead.entity';
import { Company } from './company.entity';
import { RoleLimit } from './role-limit.entity';

@Entity('users')
export class User {
  // Now we use the Supabase Auth UUID as primary key stored in `auth_user_id`
  @PrimaryColumn('uuid', { name: 'auth_user_id' })
  authUserId: string;

  // compatibility: keep `id` getter so existing code accessing `user.id` still works
  get id(): string {
    return this.authUserId;
  }

  @Column({ type: 'text', unique: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true, name: 'last_name' })
  lastName?: string;

  @Column({ type: 'text', nullable: true })
  location?: string;

  @Column({ type: 'text', nullable: true })
  phone: string;

  @Column({
    type: 'text',
    default: 'usuario',
  })
  role:
    | 'nolog'
    | 'usuario'
    | 'compania'
    | 'administrador'
    | 'usuario_plus'
    | 'usuario_diamond';

  @ManyToOne(() => RoleLimit, { eager: false })
  @JoinColumn({ name: 'role', referencedColumnName: 'role' })
  roleLimit?: RoleLimit;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  // Relaciones
  @OneToMany(() => Listing, (listing) => listing.user)
  listings: Listing[];

  @OneToMany(() => Lead, (lead) => lead.fromUser)
  leads: Lead[];

  @ManyToMany(() => Company, (company) => company.users)
  companies?: Company[];
}
