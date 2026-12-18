import { test, expect } from '@playwright/test';
import { RESPONS_KOSONG } from '../src/test/produkMock';

const URL_API = /^http:\/\/api\.test\/api\/products\?/;

test('buka / → kerangka dashboard tampil', async ({ page }) => {
  await page.route(URL_API, (route) => route.fulfill({ json: RESPONS_KOSONG }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Produk' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gelap' })).toBeVisible();
});

test('ganti tema → kelas dark terpasang dan bertahan setelah reload', async ({ page }) => {
  await page.route(URL_API, (route) => route.fulfill({ json: RESPONS_KOSONG }));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Gelap' }).click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await expect(page.getByRole('button', { name: 'Gelap' })).toHaveAttribute('aria-pressed', 'true');
});
