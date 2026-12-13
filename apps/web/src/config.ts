// Satu-satunya tempat membaca env (kode lain mengimpor dari sini).
const apiUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const config = {
  /** Awalan alamat API; kosong = relatif (proxy Vite). */
  apiUrl,
} as const;
