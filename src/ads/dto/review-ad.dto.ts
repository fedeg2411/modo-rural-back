import { IsOptional, IsString, MaxLength, IsIn } from 'class-validator';

export class ReviewAdDto {
  @IsString()
  @IsIn(['accepted', 'rejected'])
  status: 'accepted' | 'rejected';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reviewComment?: string;
}
