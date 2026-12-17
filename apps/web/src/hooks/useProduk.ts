import { useCallback, useEffect, useState } from 'react';
import { ambilProduk } from '../api';
import type { PageMeta, PerPage, Product } from '../types/api';

type Hasil = { key: string; status: 'ok'; data: Product[]; meta: PageMeta } | { key: string; status: 'gagal' };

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
        setHasil({ key, status: 'ok', data: res.data, meta: res.meta });
      })
      .catch(() => {
        if (!ctl.signal.aborted) setHasil({ key, status: 'gagal' });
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
  return {
    status,
    data: terkini?.status === 'ok' ? terkini.data : [],
    meta: terkini?.status === 'ok' ? terkini.meta : null,
    page,
    perPage,
    setPage,
    setPerPage,
    cobaLagi,
  };
}
