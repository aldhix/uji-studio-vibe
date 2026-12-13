import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { StatusApi } from './StatusApi';
import type { HealthResponse } from '../types/api';

const sehat: HealthResponse = { status: 'ok' };

afterEach(() => vi.unstubAllGlobals());

it('menampilkan skeleton saat memuat', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  render(<StatusApi />);
  expect(screen.getByTestId('skeleton')).toBeInTheDocument();
});

it('menampilkan "API terhubung" bila GET /api/health 200', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(sehat), { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  render(<StatusApi />);
  expect(await screen.findByText('API terhubung')).toBeInTheDocument();
  expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/health$/);
});

it('menampilkan "API tidak terhubung" bila jaringan gagal', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  render(<StatusApi />);
  expect(await screen.findByText('API tidak terhubung')).toBeInTheDocument();
});

it('menampilkan "API tidak terhubung" bila status bukan 200', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 500 })));
  render(<StatusApi />);
  expect(await screen.findByText('API tidak terhubung')).toBeInTheDocument();
});
