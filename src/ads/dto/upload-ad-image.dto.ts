import { IsString } from 'class-validator';

export class UploadAdImageDto {
  @IsString()
  fileName: string; // Nombre del archivo original
}
