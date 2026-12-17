import { describe, it, expect } from 'vitest';
import { formatRupiah } from './format';

describe('formatRupiah', () => {
  it('menghilangkan .00', () => expect(formatRupiah('45000.00')).toBe('Rp45.000'));
  it('menampilkan desimal bila bukan .00', () => {
    expect(formatRupiah('45000.50')).toBe('Rp45.000,50');
    expect(formatRupiah('1250.05')).toBe('Rp1.250,05');
  });
  it('angka besar dan kecil', () => {
    expect(formatRupiah('1234567.00')).toBe('Rp1.234.567');
    expect(formatRupiah('0.00')).toBe('Rp0');
    expect(formatRupiah('999.00')).toBe('Rp999');
  });
});
