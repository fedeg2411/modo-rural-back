import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { RoleLimit } from './role-limit.entity';

@Entity('role_change_requests')
export class RoleChangeRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_auth_id' })
  userAuthId: string;

  @ManyToOne(() => User, { eager: false })
  @JoinColumn({ name: 'user_auth_id', referencedColumnName: 'authUserId' })
  user?: User;

  @Column({ type: 'text', name: 'requested_role' })
  requestedRole: RoleLimit['role'];

  @ManyToOne(() => RoleLimit, { eager: false })
  @JoinColumn({ name: 'requested_role', referencedColumnName: 'role' })
  requestedRoleLimit?: RoleLimit;

  @Column({ type: 'text' })
  email: string;

  @Column({ type: 'text', nullable: true })
  phone?: string | null;

  @Column({ type: 'text', nullable: true })
  message?: string | null;

  @Column({ type: 'text', default: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'timestamptz', name: 'processed_at', nullable: true })
  processedAt?: Date | null;

  @Column({ type: 'timestamptz', name: 'expires_at', nullable: true })
  expiresAt?: Date | null;
}
