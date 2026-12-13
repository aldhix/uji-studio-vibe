import { expect, it, vi } from 'vitest';
import { bacaTema, gantiTema, mulaiTema } from './tema';

function stubMedia(gelap: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: gelap, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

it('bacaTema bawaan = sistem', () => {
  expect(bacaTema()).toBe('sistem');
});

it('mulaiTema mengikuti perangkat gelap bila pilihan sistem', () => {
  stubMedia(true);
  mulaiTema();
  expect(document.documentElement).toHaveClass('dark');
  vi.unstubAllGlobals();
});

it('pilihan tersimpan menang atas perangkat', () => {
  stubMedia(true);
  gantiTema('terang');
  mulaiTema();
  expect(document.documentElement).not.toHaveClass('dark');
  vi.unstubAllGlobals();
});
