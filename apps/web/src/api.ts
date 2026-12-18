import { config } from './config';
import type { PerPage, ProductListResponse } from './types/api';

export async function ambilProduk(page: number, perPage: PerPage, signal?: AbortSignal): Promise<ProductListResponse> {
  const query = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  const res = await fetch(`${config.apiUrl}/api/products?${query.toString()}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as ProductListResponse;
}
