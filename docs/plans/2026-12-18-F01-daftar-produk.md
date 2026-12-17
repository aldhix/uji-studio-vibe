# F01 Daftar produk — plan

Estimasi: Claude ±20 menit · Anda ±10 menit · kuota sedang · jalur fitur
Tampilan dulu: tidak. Desain (1A 2A 3A): tugas layar = cek stok & harga; HP = baris ringkas, laptop = tabel; terbaru di atas; label "API terhubung" dihapus; tanpa sidebar.

## Kriteria terima
- ☐ Daftar tampil: foto (atau ikon), nama + kode, harga `Rp45.000`, stok; stok 0 = "Habis" merah; terbaru di atas.
- ☐ Pilihan 10/25/50 per halaman, sebelumnya/berikutnya, nomor halaman, dan total data bekerja.
- ☐ Di HP semua kolom terlihat tanpa geser ke samping.
- ☐ Skeleton saat memuat; "Belum ada produk" saat kosong; pesan + "Coba lagi" saat gagal.

## Contoh kasus
- Bila di halaman 3 lalu jumlah per halaman diganti, maka kembali ke halaman 1.
- Bila halaman yang dibuka sudah tidak ada (data berkurang), maka web pindah ke halaman terakhir.

## Kasus uji
- `per_page=20` → 422; `page=999` → 200 dengan `data` kosong; `created_at` sama → urutan tetap (id terbesar dulu), tanpa baris ganda antar halaman.
- Seeder dijalankan dua kali → tetap 60 produk, data yang sudah diubah tidak tertimpa.
- Klik halaman beruntun → balasan lama tidak menimpa yang baru.

## Test UI (HP + desktop)
- Alur utama: daftar tampil, pindah halaman, ganti per halaman (+ screenshot, tanpa geser samping di HP).
- Skeleton lalu isi · kosong · gagal lalu "Coba lagi" berhasil · balasan lama datang terakhir.

## Task
1. backend: migrasi `products`, `Product`, `ProductIndexRequest`, `ProductService`, `ProductResource`, `ProductController`, `ProductFactory`, `ProductSeeder` (60 produk, sebagian berfoto, dipanggil `DatabaseSeeder`) + `ProductIndexTest`, `ProductSeederTest`.
2. frontend: `src/pages/Produk.tsx`, `components/{DaftarProduk,Pagination,FotoProduk}.tsx`, hook `useProduk.ts`, `format.ts`, tipe di `types/api.ts`, hapus `StatusApi` + test Vitest + `e2e/produk.spec.ts`.

## Kontrak API
`GET /api/products` · tanpa auth · urutan tetap: `created_at` menurun, lalu `id` menurun
| Query | Tipe | Bawaan | Keterangan |
|---|---|---|---|
| `page` | int ≥ 1 | 1 | lewat halaman terakhir → 200, `data: []` |
| `per_page` | `10` \| `25` \| `50` | 10 | |

Response 200:
`{ "data": [ { "id": 1, "code": "PRD-001", "name": "Kopi Arabika 250g", "price": "45000.00", "stock": 12, "photo_url": "http://localhost:8000/storage/products/contoh.webp" } ], "meta": { "current_page": 1, "last_page": 1, "per_page": 10, "total": 1 } }`
- `price` string 2 desimal (web menampilkan desimal hanya bila bukan `.00`); `photo_url` string atau `null`.
- Data kosong: `{ "data": [], "meta": { "current_page": 1, "last_page": 1, "per_page": 10, "total": 0 } }`
- Hanya `data` dan `meta` dengan field di atas (tanpa `links`).

Error:
- 422 `{ "message": "Jumlah per halaman harus 10, 25, atau 50.", "errors": { "per_page": ["Jumlah per halaman harus 10, 25, atau 50."] } }`
- 422 `{ "message": "Nomor halaman minimal 1.", "errors": { "page": ["Nomor halaman minimal 1."] } }`
- 500 `{ "message": "Server Error" }` → web: "Daftar produk gagal dimuat." + "Coba lagi" (sama untuk jaringan putus).

Tabel `products`: `id`, `code` (unik), `name`, `description` (null), `price` decimal(12,2), `stock` unsigned int, `photo_path` (null), `created_at`, `updated_at`; indeks `(created_at, id)`.

## Catatan review
- WAJIB, diperbaiki: kontrol halaman tetap tampil saat memuat/gagal; test UI klik beruntun; foto memakai disk bawaan (`FILESYSTEM_DISK`).
- SARAN, diperbaiki: area sentuh HP, pesan 422 tanpa bahasa Inggris (hanya kesalahan pertama), nomor halaman sangat besar.
- Ditunda ke F04: bucket foto di Laravel Cloud + paket `league/flysystem-aws-s3-v3` (langkah di `docs/DEPLOYMENT.md`).
- WAJIB, diperbaiki (uji API asli): `photo_url` selalu alamat lengkap; error `/api/*` selalu JSON.
