import { IsIn } from 'class-validator';

export class UpdateContactRequestDto {
  @IsIn(['accepted', 'rejected'])
  status: 'accepted' | 'rejected';
}
