import { useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { bacaTema, gantiTema, type Tema } from '../tema';

const PILIHAN: { nilai: Tema; label: string; Ikon: typeof Sun }[] = [
  { nilai: 'terang', label: 'Terang', Ikon: Sun },
  { nilai: 'gelap', label: 'Gelap', Ikon: Moon },
  { nilai: 'sistem', label: 'Sistem', Ikon: Monitor },
];

export function TombolTema() {
  const [tema, setTema] = useState<Tema>(bacaTema);

  return (
    <div role="group" aria-label="Tema tampilan" className="flex rounded-md border border-line p-0.5">
      {PILIHAN.map(({ nilai, label, Ikon }) => (
        <button
          key={nilai}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={tema === nilai}
          onClick={() => {
            gantiTema(nilai);
            setTema(nilai);
          }}
          className="sentuh flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 ease-out hover:bg-surface-2 aria-pressed:bg-accent aria-pressed:text-accent-fg"
        >
          <Ikon className="size-4" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
