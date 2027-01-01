import type { PaginationMeta } from './pagination-meta.types';

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}
