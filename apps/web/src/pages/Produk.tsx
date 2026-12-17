import { useProduk } from '../hooks/useProduk';
import { DaftarProduk, DaftarProdukSkeleton } from '../components/DaftarProduk';
import { Pagination } from '../components/Pagination';

export default function Produk() {
  const { status, data, meta, perPage, setPage, setPerPage, cobaLagi } = useProduk();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-4">
      <h1 className="text-base font-semibold">Produk</h1>
      <section aria-label="Daftar produk" className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {status === 'memuat' && <DaftarProdukSkeleton jumlah={perPage} />}
        {status === 'gagal' && (
          <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
            <p className="text-danger">Daftar produk gagal dimuat.</p>
            <button
              type="button"
              onClick={cobaLagi}
              className="sentuh h-9 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg transition-colors duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent"
            >
              Coba lagi
            </button>
          </div>
        )}
        {status === 'ok' && meta && meta.total === 0 && <p className="p-6 text-center text-muted">Belum ada produk</p>}
        {status === 'ok' && data.length > 0 && <DaftarProduk produk={data} />}
        {meta && meta.total > 0 && (
          <Pagination meta={meta} perPage={perPage} onPage={setPage} onPerPage={setPerPage} />
        )}
      </section>
    </main>
  );
}
