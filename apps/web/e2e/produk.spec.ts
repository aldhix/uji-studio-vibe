import { test, expect, type Page } from '@playwright/test';
import { bikinRespons, RESPONS_KOSONG, ERROR_500 } from '../src/test/produkMock';
import type { PerPage } from '../src/types/api';

const URL_API = /^http:\/\/api\.test\/api\/products\?/;

function query(url: string) {
  const q = new URL(url).searchParams;
  return { page: Number(q.get('page')), perPage: Number(q.get('per_page')) as PerPage };
}

async function mockNormal(page: Page) {
  await page.route(URL_API, (route) => {
    const { page: p, perPage } = query(route.request().url());
    return route.fulfill({ json: bikinRespons(p, perPage) });
  });
}

const tanpaGeserSamping = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('alur utama: daftar tampil, pindah halaman, ganti per halaman', async ({ page }, info) => {
  await mockNormal(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Produk' })).toBeVisible();
  await expect(page.getByText('Produk contoh 60')).toBeVisible();
  await expect(page.getByText('PRD-060')).toBeVisible();
  await expect(page.getByText('Rp60.000')).toBeVisible();
  await expect(page.getByText('Habis').first()).toBeVisible();
  await expect(page.getByText('Total 60 produk')).toBeVisible();
  expect(await tanpaGeserSamping(page)).toBe(true);
  await page.screenshot({ path: `e2e-screenshots/produk-${info.project.name}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Berikutnya' }).click();
  await expect(page.getByText('Produk contoh 50')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Halaman 2' })).toHaveAttribute('aria-current', 'page');

  await page.getByRole('combobox', { name: 'Per halaman' }).selectOption('25');
  await expect(page.getByText('Produk contoh 36')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Halaman 1' })).toHaveAttribute('aria-current', 'page');
});

test('skeleton lalu isi', async ({ page }) => {
  let lepas: () => void = () => {};
  const tahan = new Promise<void>((r) => (lepas = r));
  await page.route(URL_API, async (route) => {
    await tahan;
    await route.fulfill({ json: bikinRespons(1, 10) });
  });
  await page.goto('/');
  await expect(page.getByLabel('Memuat daftar produk')).toBeVisible();
  lepas();
  await expect(page.getByText('Produk contoh 60')).toBeVisible();
  await expect(page.getByLabel('Memuat daftar produk')).toBeHidden();
});

test('kosong → "Belum ada produk"', async ({ page }) => {
  await page.route(URL_API, (route) => route.fulfill({ json: RESPONS_KOSONG }));
  await page.goto('/');
  await expect(page.getByText('Belum ada produk')).toBeVisible();
});

test('gagal → pesan, lalu "Coba lagi" berhasil', async ({ page }) => {
  let gagal = true;
  await page.route(URL_API, (route) => {
    if (gagal) return route.fulfill({ status: 500, json: ERROR_500 });
    return route.fulfill({ json: bikinRespons(1, 10) });
  });
  await page.goto('/');
  await expect(page.getByText('Daftar produk gagal dimuat.')).toBeVisible();
  gagal = false;
  await page.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(page.getByText('Produk contoh 60')).toBeVisible();
  await expect(page.getByText('Daftar produk gagal dimuat.')).toBeHidden();
});

test('halaman di luar batas → pindah ke halaman terakhir', async ({ page }) => {
  // data berkurang jadi 25 produk: halaman 6 sudah tidak ada
  let dataBerkurang = false;
  await page.route(URL_API, (route) => {
    const { page: p, perPage } = query(route.request().url());
    return route.fulfill({ json: bikinRespons(p, perPage, dataBerkurang ? 25 : 60) });
  });
  await page.goto('/');
  await expect(page.getByText('Produk contoh 60')).toBeVisible();
  dataBerkurang = true;
  await page.getByRole('button', { name: 'Halaman 6' }).click();
  await expect(page.getByText('Total 25 produk')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Halaman 3' })).toHaveAttribute('aria-current', 'page');
});

test('klik beruntun: balasan lama datang terakhir tidak menimpa yang baru', async ({ page }) => {
  let lepasLama: () => void = () => {};
  const lama = new Promise<void>((r) => (lepasLama = r));
  let lamaSelesai: () => void = () => {};
  const selesai = new Promise<void>((r) => (lamaSelesai = r));
  await page.route(URL_API, async (route) => {
    const { page: p, perPage } = query(route.request().url());
    if (p === 2) await lama;
    await route.fulfill({ json: bikinRespons(p, perPage) }).catch(() => {});
    if (p === 2) lamaSelesai();
  });
  await page.goto('/');
  await expect(page.getByText('Produk contoh 60')).toBeVisible();
  await page.getByRole('button', { name: 'Halaman 2' }).click();
  await expect(page.getByLabel('Memuat daftar produk')).toBeVisible();
  await page.getByRole('button', { name: 'Halaman 3' }).click();
  await expect(page.getByText('Produk contoh 40')).toBeVisible();
  lepasLama();
  await selesai;
  await page.waitForTimeout(200); // beri waktu bila balasan lama keliru dipakai
  await expect(page.getByText('Produk contoh 40')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Halaman 3' })).toHaveAttribute('aria-current', 'page');
});
