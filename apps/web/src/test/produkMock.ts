// Data tiruan untuk test (Vitest dan Playwright). Bentuk = contoh JSON Kontrak API; urutan id menurun.
import type { PerPage, Product, ProductListResponse } from '../types/api';

export const TOTAL_MOCK = 60;

const SEMUA: Product[] = Array.from({ length: TOTAL_MOCK }, (_, i) => {
  const id = TOTAL_MOCK - i;
  return {
    id,
    code: `PRD-${String(id).padStart(3, '0')}`,
    name: id === 1 ? 'Kopi Arabika 250g' : `Produk contoh ${id}`,
    price: id === 1 ? '45000.00' : id % 7 === 0 ? '12500.50' : `${id * 1000}.00`,
    stock: id === 1 ? 12 : id % 5 === 0 ? 0 : id,
    photo_url: id % 3 === 0 ? null : `http://localhost:8000/storage/products/contoh-${id}.webp`,
  };
});

/** Respons 200 untuk page/per_page; meta dihitung dari TOTAL_MOCK. */
export function bikinRespons(page: number, perPage: PerPage, total = TOTAL_MOCK): ProductListResponse {
  const semua = SEMUA.slice(0, total);
  const mulai = (page - 1) * perPage;
  return {
    data: semua.slice(mulai, mulai + perPage),
    meta: { current_page: page, last_page: Math.max(1, Math.ceil(total / perPage)), per_page: perPage, total },
  };
}

/** Salinan persis contoh Kontrak API: data kosong. */
export const RESPONS_KOSONG: ProductListResponse = {
  data: [],
  meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 },
};

/** Salinan persis contoh error 500. */
export const ERROR_500 = { message: 'Server Error' };
