import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleLimitDto } from './create-role-limit.dto';

export class UpdateRoleLimitDto extends PartialType(CreateRoleLimitDto) {}
// All fields are inherited from CreateRoleLimitDto, so no changes needed here.
