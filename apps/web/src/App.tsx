import { Header } from './components/Header';
import { StatusApi } from './components/StatusApi';

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 p-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-base font-semibold">Produk</h1>
          <StatusApi />
        </div>
        <section
          aria-label="Daftar produk"
          className="mt-6 rounded-xl border border-line bg-surface p-6 text-center text-muted"
        >
          Belum ada produk. Daftar produk akan tampil di sini.
        </section>
      </main>
    </div>
  );
}
