import { Package } from 'lucide-react';
import { TombolTema } from './TombolTema';

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface">
      <div className="mx-auto flex h-12 w-full max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-2 font-semibold">
          <Package className="size-4 text-accent" aria-hidden="true" />
          Manajemen Produk
        </div>
        <TombolTema />
      </div>
    </header>
  );
}
