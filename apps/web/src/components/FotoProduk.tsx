import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export function FotoProduk({ url }: { url: string | null }) {
  const [gagal, setGagal] = useState(false);
  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-surface-2 text-muted">
      {url && !gagal ? (
        <img src={url} alt="" loading="lazy" className="size-full object-cover" onError={() => setGagal(true)} />
      ) : (
        <ImageOff data-testid="foto-kosong" className="size-4" aria-hidden="true" />
      )}
    </div>
  );
}
