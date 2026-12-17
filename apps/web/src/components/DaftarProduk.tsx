import type { Product } from '../types/api';
import { formatRupiah } from '../format';
import { FotoProduk } from './FotoProduk';
import { Skeleton } from './Skeleton';

// HP: tiap baris = grid (foto | nama+kode | harga/stok). Laptop: tabel biasa.
const baris = 'grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-3 md:table-row md:px-0 md:py-0';
const sel = 'md:table-cell md:px-4 md:py-2 md:align-middle';

export function DaftarProduk({ produk }: { produk: Product[] }) {
  return (
    <table className="block w-full md:table">
      <thead className="hidden border-b border-line bg-surface-2 text-left text-xs text-muted md:table-header-group">
        <tr>
          <th scope="col" className="w-16 px-4 py-2 font-medium"><span className="sr-only">Foto</span></th>
          <th scope="col" className="px-4 py-2 font-medium">Produk</th>
          <th scope="col" className="px-4 py-2 text-right font-medium">Harga</th>
          <th scope="col" className="px-4 py-2 text-right font-medium">Stok</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-line md:table-row-group">
        {produk.map((p) => (
          <tr key={p.id} className={`${baris} transition-colors duration-150 hover:bg-surface-2`}>
            <td className={`row-span-2 ${sel}`}><FotoProduk url={p.photo_url} /></td>
            <td className={`row-span-2 min-w-0 ${sel}`}>
              <p className="truncate font-medium">{p.name}</p>
              <p className="truncate text-xs text-muted">{p.code}</p>
            </td>
            <td className={`text-right font-medium tabular-nums ${sel}`}>{formatRupiah(p.price)}</td>
            <td className={`text-right text-xs tabular-nums md:text-sm ${sel}`}>
              {p.stock === 0 ? (
                <span className="font-medium text-danger">Habis</span>
              ) : (
                <>
                  <span className="text-muted md:hidden">Stok </span>
                  {p.stock}
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DaftarProdukSkeleton({ jumlah }: { jumlah: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat daftar produk" className="divide-y divide-line">
      {Array.from({ length: jumlah }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3 md:py-2">
          <Skeleton className="size-10 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-3 w-10" />
          </div>
        </div>
      ))}
    </div>
  );
}
