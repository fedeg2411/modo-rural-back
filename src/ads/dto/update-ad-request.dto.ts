import { PartialType } from '@nestjs/mapped-types';
import { BaseAdPayloadDto } from './create-ad.dto';

export class UpdateAdRequestDto extends PartialType(BaseAdPayloadDto) {}
