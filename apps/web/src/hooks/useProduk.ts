import { useCallback, useEffect, useState } from 'react';
import { ambilProduk } from '../api';
import type { PageMeta, PerPage, Product } from '../types/api';

/** `total` terakhir tetap disimpan saat gagal agar kontrol halaman tidak hilang. */
type Hasil = { key: string; status: 'ok' | 'gagal'; data: Product[]; total: number | null };

export type StatusProduk = 'memuat' | 'ok' | 'gagal';

export function useProduk() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPageState] = useState<PerPage>(10);
  const [ulang, setUlang] = useState(0);
  const [hasil, setHasil] = useState<Hasil | null>(null);

  const key = `${page}:${perPage}:${ulang}`;

  useEffect(() => {
    const ctl = new AbortController();
    ambilProduk(page, perPage, ctl.signal)
      .then((res) => {
        // Balasan lama (permintaan sudah diganti/dibatalkan) diabaikan.
        if (ctl.signal.aborted) return;
        if (res.data.length === 0 && res.meta.total > 0 && page > res.meta.last_page) {
          setPage(res.meta.last_page);
          return;
        }
        setHasil({ key, status: 'ok', data: res.data, total: res.meta.total });
      })
      .catch(() => {
        if (!ctl.signal.aborted) setHasil((lama) => ({ key, status: 'gagal', data: [], total: lama?.total ?? null }));
      });
    return () => ctl.abort();
  }, [page, perPage, key]);

  const setPerPage = useCallback((nilai: PerPage) => {
    setPerPageState(nilai);
    setPage(1);
  }, []);
  const cobaLagi = useCallback(() => setUlang((n) => n + 1), []);

  const terkini = hasil && hasil.key === key ? hasil : null;
  const status: StatusProduk = terkini ? terkini.status : 'memuat';
  const total = hasil?.total ?? null;
  // Memakai halaman yang diminta, jadi nomor aktif langsung berubah saat masih memuat.
  const meta: PageMeta | null =
    total === null
      ? null
      : { current_page: page, last_page: Math.max(1, Math.ceil(total / perPage)), per_page: perPage, total };
  return {
    status,
    data: terkini?.data ?? [],
    meta,
    perPage,
    setPage,
    setPerPage,
    cobaLagi,
  };
}
