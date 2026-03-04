import { IsIn } from 'class-validator';

export class UpdateUserRoleDto {
  @IsIn(['nolog', 'usuario', 'compania', 'administrador'])
  role: 'nolog' | 'usuario' | 'compania' | 'administrador';
}
