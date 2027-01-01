import type { PaginatedResponse } from '../types';

const DEFAULT_PAGE_LIMIT = 100;
const DEFAULT_CONCURRENCY = 4;
const MAX_PAGES_SAFETY_CAP = 100;

export async function fetchAllPages<T>(
  fetchPage: (page: number, limit: number) => Promise<PaginatedResponse<T>>,
  options?: { limit?: number; concurrency?: number },
): Promise<T[]> {
  const limit = options?.limit ?? DEFAULT_PAGE_LIMIT;
  const concurrency = options?.concurrency ?? DEFAULT_CONCURRENCY;

  const first = await fetchPage(1, limit);
  const totalPages = Math.min(first.pagination.totalPages, MAX_PAGES_SAFETY_CAP);
  if (totalPages <= 1) {
    return first.items;
  }

  const allItems = [...first.items];
  for (let start = 2; start <= totalPages; start += concurrency) {
    const pageNumbers: number[] = [];
    for (let p = start; p < start + concurrency && p <= totalPages; p += 1) {
      pageNumbers.push(p);
    }
    const batch = await Promise.all(pageNumbers.map((page) => fetchPage(page, limit)));
    for (const res of batch) {
      allItems.push(...res.items);
    }
  }

  return allItems;
}
