/**
 * DTO para respuesta de métrica (vista/clic)
 */
export class MetricResponseDto {
  id: string;
  viewCount?: number;
  clickCount?: number;
  message: string;
}
