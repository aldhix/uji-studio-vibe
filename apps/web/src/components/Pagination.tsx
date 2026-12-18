import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta, PerPage } from '../types/api';

export const PILIHAN_PER_HALAMAN: readonly PerPage[] = [10, 25, 50];

/** Nomor halaman yang ditampilkan; null = "…". */
export function nomorHalaman(sekarang: number, terakhir: number): (number | null)[] {
  const set = new Set([1, terakhir, sekarang - 1, sekarang, sekarang + 1]);
  const urut = [...set].filter((n) => n >= 1 && n <= terakhir).sort((a, b) => a - b);
  const hasil: (number | null)[] = [];
  urut.forEach((n, i) => {
    const sebelumnya = urut[i - 1];
    if (sebelumnya !== undefined && n - sebelumnya > 1) hasil.push(null);
    hasil.push(n);
  });
  return hasil;
}

const tombol =
  'sentuh inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-line px-2 text-sm tabular-nums transition-colors duration-150 hover:bg-surface-2 active:bg-line focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent';

interface Props {
  meta: PageMeta;
  perPage: PerPage;
  onPage: (halaman: number) => void;
  onPerPage: (nilai: PerPage) => void;
}

export function Pagination({ meta, perPage, onPage, onPerPage }: Props) {
  const { current_page: sekarang, last_page: terakhir, total } = meta;
  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center justify-between gap-3 md:justify-start md:gap-6">
        <p className="text-xs text-muted">Total {total} produk</p>
        <label className="flex items-center gap-2 text-xs text-muted">
          Per halaman
          <select
            value={perPage}
            onChange={(e) => onPerPage(Number(e.target.value) as PerPage)}
            className="h-8 pointer-coarse:h-11 rounded-md border border-line bg-surface px-2 text-sm text-fg focus-visible:ring-2 focus-visible:ring-accent"
          >
            {PILIHAN_PER_HALAMAN.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <nav aria-label="Halaman" className="flex items-center justify-center gap-1">
        <button type="button" className={tombol} disabled={sekarang <= 1} onClick={() => onPage(sekarang - 1)} aria-label="Sebelumnya" title="Sebelumnya">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        {nomorHalaman(sekarang, terakhir).map((n, i) =>
          n === null ? (
            <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">…</span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onPage(n)}
              aria-label={`Halaman ${n}`}
              aria-current={n === sekarang ? 'page' : undefined}
              className={`${tombol} ${n === sekarang ? 'border-accent bg-accent text-accent-fg hover:bg-accent' : ''}`}
            >
              {n}
            </button>
          ),
        )}
        <button type="button" className={tombol} disabled={sekarang >= terakhir} onClick={() => onPage(sekarang + 1)} aria-label="Berikutnya" title="Berikutnya">
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
