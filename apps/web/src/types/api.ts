// Tipe dari Kontrak API (docs/plans). Satu sumber untuk kode dan mock.

/** Pilihan jumlah per halaman (query `per_page`). */
export type PerPage = 10 | 25 | 50;

/** Satu produk di GET /api/products. `price` string 2 desimal, `photo_url` string atau null. */
export interface Product {
  id: number;
  code: string;
  name: string;
  price: string;
  stock: number;
  photo_url: string | null;
}

export interface PageMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

/** GET /api/products → 200 */
export interface ProductListResponse {
  data: Product[];
  meta: PageMeta;
}

/** 422 dari GET /api/products */
export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}

/** 500 */
export interface ServerErrorResponse {
  message: string;
}
