import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, renderHook, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Produk from './Produk';
import { useProduk } from '../hooks/useProduk';
import { bikinRespons, RESPONS_KOSONG, ERROR_500, TOTAL_MOCK } from '../test/produkMock';
import type { PerPage, ProductListResponse } from '../types/api';

type Resolver = (res: Response) => void;
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const parse = (url: string) => {
  const q = new URL(url, 'http://x').searchParams;
  return { page: Number(q.get('page')), perPage: Number(q.get('per_page')) as PerPage };
};
/** Jawab otomatis sesuai query. */
const jawabOtomatis = (total = TOTAL_MOCK) =>
  fetchMock.mockImplementation((url) => {
    const { page, perPage } = parse(url);
    return Promise.resolve(json(bikinRespons(page, perPage, total)));
  });

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('Produk: daftar', () => {
  it('skeleton saat memuat, lalu isi: nama, kode, harga, stok', async () => {
    jawabOtomatis();
    render(<Produk />);
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(0);
    const baris = await screen.findByText('Produk contoh 60');
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/products?page=1&per_page=10');
    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument();
    const tr = baris.closest('tr') as HTMLElement;
    expect(within(tr).getByText('PRD-060')).toBeInTheDocument();
    expect(within(tr).getByText('Rp60.000')).toBeInTheDocument();
    expect(within(tr).getByText('Habis')).toHaveClass('text-danger'); // id 60 → stok 0
  });

  it('stok 12 tampil dan desimal hanya bila bukan .00; terbaru (id besar) di atas', async () => {
    jawabOtomatis();
    const user = userEvent.setup();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    await user.click(screen.getByRole('button', { name: 'Halaman 6' }));
    const kopi = (await screen.findByText('Kopi Arabika 250g')).closest('tr') as HTMLElement;
    expect(within(kopi).getByText('Rp45.000')).toBeInTheDocument();
    expect(kopi).toHaveTextContent('12');
    expect(within(kopi).queryByText('Habis')).not.toBeInTheDocument();
    const nama = screen.getAllByRole('row').slice(1).map((r) => r.querySelector('p')?.textContent);
    expect(nama[0]).toBe('Produk contoh 10');
    expect(nama.at(-1)).toBe('Kopi Arabika 250g');
  });

  it('harga dengan sen: Rp12.500,50', async () => {
    jawabOtomatis();
    render(<Produk />);
    expect(await screen.findByText('Rp12.500,50')).toBeInTheDocument(); // id 56 (kelipatan 7)
  });

  it('foto null → ikon; foto gagal dimuat → ikon', async () => {
    jawabOtomatis();
    const { container } = render(<Produk />);
    await screen.findByText('Produk contoh 60');
    // id 60, 57 tanpa foto (kelipatan 3)
    const sebelum = screen.getAllByTestId('foto-kosong').length;
    expect(sebelum).toBeGreaterThan(0);
    const img = container.querySelector('img') as HTMLImageElement;
    act(() => img.dispatchEvent(new Event('error')));
    await waitFor(() => expect(screen.getAllByTestId('foto-kosong').length).toBe(sebelum + 1));
  });

  it('total data tampil', async () => {
    jawabOtomatis();
    render(<Produk />);
    expect(await screen.findByText('Total 60 produk')).toBeInTheDocument();
  });

  it('kosong → "Belum ada produk"', async () => {
    fetchMock.mockResolvedValue(json(RESPONS_KOSONG));
    render(<Produk />);
    expect(await screen.findByText('Belum ada produk')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Halaman' })).not.toBeInTheDocument();
  });

  it('500 → pesan + "Coba lagi" yang berhasil memuat ulang', async () => {
    fetchMock.mockResolvedValueOnce(json(ERROR_500, 500));
    const user = userEvent.setup();
    render(<Produk />);
    expect(await screen.findByText('Daftar produk gagal dimuat.')).toBeInTheDocument();
    jawabOtomatis();
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(await screen.findByText('Produk contoh 60')).toBeInTheDocument();
    expect(screen.queryByText('Daftar produk gagal dimuat.')).not.toBeInTheDocument();
  });

  it('jaringan putus → pesan yang sama', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<Produk />);
    expect(await screen.findByText('Daftar produk gagal dimuat.')).toBeInTheDocument();
  });
});

describe('Produk: pagination', () => {
  it('sebelumnya nonaktif di halaman 1; berikutnya pindah ke 2 dan nomor aktif berubah', async () => {
    jawabOtomatis();
    const user = userEvent.setup();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    expect(screen.getByRole('button', { name: 'Sebelumnya' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Berikutnya' }));
    expect(await screen.findByText('Produk contoh 50')).toBeInTheDocument();
    expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/products?page=2&per_page=10');
    expect(screen.getByRole('button', { name: 'Halaman 2' })).toHaveAttribute('aria-current', 'page');
  });

  it('klik nomor halaman; berikutnya nonaktif di halaman terakhir', async () => {
    jawabOtomatis();
    const user = userEvent.setup();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    await user.click(screen.getByRole('button', { name: 'Halaman 6' }));
    await screen.findByText('Kopi Arabika 250g');
    expect(screen.getByRole('button', { name: 'Berikutnya' })).toBeDisabled();
  });

  it('pilihan per halaman 10/25/50; ganti dari halaman 3 → kembali ke halaman 1', async () => {
    jawabOtomatis();
    const user = userEvent.setup();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    const pilih = screen.getByRole('combobox', { name: 'Per halaman' });
    expect(within(pilih).getAllByRole('option').map((o) => o.textContent)).toEqual(['10', '25', '50']);
    await user.click(screen.getByRole('button', { name: 'Halaman 2' }));
    await user.click(await screen.findByRole('button', { name: 'Berikutnya' }));
    await screen.findByText('Produk contoh 40');
    expect(screen.getByRole('button', { name: 'Halaman 3' })).toHaveAttribute('aria-current', 'page');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Per halaman' }), '25');
    await screen.findByText('Produk contoh 60');
    expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/products?page=1&per_page=25');
    expect(screen.getByRole('button', { name: 'Halaman 1' })).toHaveAttribute('aria-current', 'page');
  });

  it('saat memuat: kontrol halaman tetap ada, fokus tidak hilang, nomor aktif = yang diminta', async () => {
    jawabOtomatis();
    const user = userEvent.setup();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    fetchMock.mockImplementation(() => new Promise<Response>(() => {}));
    const berikutnya = screen.getByRole('button', { name: 'Berikutnya' });
    await user.click(berikutnya);
    expect(screen.getByLabelText('Memuat daftar produk').children).toHaveLength(10);
    expect(berikutnya).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Halaman 2' })).toHaveAttribute('aria-current', 'page');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Per halaman' }), '25');
    expect(screen.getByLabelText('Memuat daftar produk').children).toHaveLength(25);
    expect(screen.getByRole('button', { name: 'Halaman 3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Halaman 6' })).not.toBeInTheDocument();
  });

  it('halaman di luar batas (data kosong, total > 0) → pindah ke last_page', async () => {
    const user = userEvent.setup();
    jawabOtomatis();
    render(<Produk />);
    await screen.findByText('Produk contoh 60');
    // data berkurang jadi 25: halaman 6 sudah tidak ada
    jawabOtomatis(25);
    fetchMock.mockImplementationOnce(() => {
      const kosong: ProductListResponse = { data: [], meta: { current_page: 6, last_page: 3, per_page: 10, total: 25 } };
      return Promise.resolve(json(kosong));
    });
    await user.click(screen.getByRole('button', { name: 'Halaman 6' }));
    await screen.findByText('Total 25 produk');
    expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/products?page=3&per_page=10');
    expect(screen.getByRole('button', { name: 'Halaman 3' })).toHaveAttribute('aria-current', 'page');
  });

  it('klik beruntun: balasan lama datang terakhir tidak menimpa yang baru', async () => {
    const tunda = new Map<number, Resolver>();
    fetchMock.mockImplementation(
      (url) => new Promise<Response>((r) => tunda.set(parse(url).page, r)), // abaikan signal: balasan tetap datang
    );
    const { result } = renderHook(() => useProduk());
    await waitFor(() => expect(tunda.has(1)).toBe(true));
    await act(async () => tunda.get(1)?.(json(bikinRespons(1, 10))));
    await waitFor(() => expect(result.current.status).toBe('ok'));
    act(() => result.current.setPage(2));
    await waitFor(() => expect(tunda.has(2)).toBe(true));
    act(() => result.current.setPage(3));
    await waitFor(() => expect(tunda.has(3)).toBe(true));
    await act(async () => tunda.get(3)?.(json(bikinRespons(3, 10)))); // baru datang dulu
    await act(async () => tunda.get(2)?.(json(bikinRespons(2, 10)))); // lama datang belakangan
    expect(result.current.status).toBe('ok');
    expect(result.current.meta?.current_page).toBe(3);
    expect(result.current.data[0]?.name).toBe('Produk contoh 40');
  });
});
