/**
 * DTO para respuesta paginada de búsqueda
 */
export class PaginatedListingResponseDto {
  items: any[];
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}
