import { test, expect } from '@playwright/test';
import type { HealthResponse } from '../src/types/api';

const sehat: HealthResponse = { status: 'ok' };

test('buka / → kerangka dashboard + status API tampil', async ({ page }, info) => {
  await page.route('http://api.test/api/health', (route) => route.fulfill({ json: sehat }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Produk' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gelap' })).toBeVisible();
  await expect(page.getByText('API terhubung')).toBeVisible();
  if (info.project.name === 'hp') await page.screenshot({ path: 'e2e-screenshots/dashboard-hp.png', fullPage: true });
});

test('API gagal → "API tidak terhubung", bukan layar kosong', async ({ page }) => {
  await page.route('http://api.test/api/health', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByText('API tidak terhubung')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Produk' })).toBeVisible();
});

test('ganti tema → kelas dark terpasang dan bertahan setelah reload', async ({ page }) => {
  await page.route('http://api.test/api/health', (route) => route.fulfill({ json: sehat }));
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
