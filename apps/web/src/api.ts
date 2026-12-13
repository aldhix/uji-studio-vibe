import { config } from './config';
import type { HealthResponse } from './types/api';

export async function cekKesehatan(signal?: AbortSignal): Promise<HealthResponse> {
  const res = await fetch(`${config.apiUrl}/api/health`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as HealthResponse;
  if (data.status !== 'ok') throw new Error('Respons tidak dikenal');
  return data;
}
