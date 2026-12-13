import { useEffect, useState } from 'react';
import { CircleCheck, CircleX } from 'lucide-react';
import { cekKesehatan } from '../api';
import { Skeleton } from './Skeleton';

type Status = 'memuat' | 'terhubung' | 'gagal';

export function StatusApi() {
  const [status, setStatus] = useState<Status>('memuat');

  useEffect(() => {
    const ctl = new AbortController();
    cekKesehatan(ctl.signal)
      .then(() => setStatus('terhubung'))
      .catch(() => {
        if (!ctl.signal.aborted) setStatus('gagal');
      });
    return () => ctl.abort();
  }, []);

  if (status === 'memuat') return <Skeleton className="h-6 w-28" />;

  const ok = status === 'terhubung';
  const Ikon = ok ? CircleCheck : CircleX;
  return (
    <p role="status" className={`flex items-center gap-1 text-xs font-medium ${ok ? 'text-success' : 'text-danger'}`}>
      <Ikon className="size-4" aria-hidden="true" />
      {ok ? 'API terhubung' : 'API tidak terhubung'}
    </p>
  );
}
