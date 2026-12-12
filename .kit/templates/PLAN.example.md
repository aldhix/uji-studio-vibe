# F06 Daftar siswa — plan (contoh format, v1.4.11)

Estimasi: Claude ±30 menit · Anda ±10 menit · kuota sedang · jalur fitur

Tampilan dulu: tidak (isi `ya` bila tampilan berupa alur: wizard, form bertahap, isian di HP → frontend dengan data tiruan dicoba owner sebelum backend)

## Kriteria terima
- ☐ Daftar siswa tampil 20 per halaman, bisa pindah halaman.
- ☐ Filter jurusan dan kotak cari nama bekerja bersamaan.
- ☐ Urutkan nama A–Z / Z–A.
- ☐ Pesan jelas bila tidak ada data atau server error.

## Contoh kasus aturan bisnis (2–3, dikonfirmasi owner)
- Bila siswa berstatus keluar, maka tidak tampil di daftar dan tidak bisa login.
- Bila filter jurusan dan kata cari diisi bersamaan, maka hasil memenuhi keduanya.

## Status × tombol/label (hanya bila fitur punya status: draf, terjadwal, terbit, …; tiap baris = 1 test)
| Status | Label | Tombol utama | Tombol lain/menu ⋮ |
|---|---|---|---|
| aktif | Aktif (hijau) | Ubah | Keluarkan |
| keluar | Keluar (abu-abu) | - | Aktifkan lagi |

## Kasus uji (pilih yang berlaku; tiap kasus = 1 test)
Checklist: hak akses (peran lain, data milik orang lain, akun nonaktif/keluar/arsip) · isian kosong + peran salah (403/404 dulu, bukan 422) · jalan ulang (seeder/deploy dua kali tidak menimpa data) · layar setelah aksi (hapus, gagal, 403, muat lagi) · halaman ditinggal (timer, tab, sumber daya; draf isian tidak hilang) · kirim beruntun/bersamaan (klik cepat dua kali, balasan lama datang terakhir, dua tab membuat data yang sama → tanpa 500/data ganda; test di jenis database production, mis. MySQL, bukan SQLite) · waktu (test membekukan waktu, urutan data tetap).
- Siswa membuka `GET /api/students` → 403.
- `per_page=500` → 422; tanpa data → teks "Belum ada siswa."
- Hapus satu baris lalu "Muat lagi" → tidak ada baris terlewat atau ganda.
- Klik "Keluarkan" dua kali cepat → satu permintaan; data sudah dibuat permintaan lain → 409, bukan 500.

## Test UI (Playwright; hanya fitur bertampilan, maks. ±5, tiap butir = 1 test oleh `frontend`, HP + desktop, mock = JSON Kontrak API)
Pilih: alur utama · kriteria terima yang terlihat di layar · skeleton saat memuat · klik ganda = 1 permintaan + tombol nonaktif · error dekat isian lalu hilang saat diubah · tombol/label per status · dua tab/balasan lama.
- Alur utama: buka `/students` → daftar tampil (screenshot HP untuk reviewer).
- Skeleton tampil saat daftar dimuat; "Belum ada siswa." bila `data` kosong.
- Klik "Keluarkan" dua kali cepat → 1 permintaan, tombol nonaktif, label berubah "Keluar".

## Task (15–30 menit, file + test)
1. backend: `GET /api/students` + filter/cari/sort/paginasi — `StudentController`, `StudentIndexRequest`, `StudentService` + Feature test.
2. frontend: halaman `Students.tsx` + komponen filter, tipe di `src/types/api.ts` — test dengan mock sesuai kontrak + `e2e/students.spec.ts` (Test UI).

## Kontrak API (tidak dihitung dalam batas 15 baris plan)
`GET /api/students` · auth: Sanctum, hanya guru/admin
Query (semua opsional):
| Nama | Tipe | Bawaan | Keterangan |
|---|---|---|---|
| `search` | string ≤ 100 | - | cari di `name` (mengandung, tidak peka huruf besar) |
| `major_codes` | string, dipisah koma | - | filter jurusan, mis. `TKJ,RPL` |
| `sort` | `name` \| `-name` \| `created_at` \| `-created_at` | `name` | `-` = menurun |
| `page` | int ≥ 1 | 1 | |
| `per_page` | int 1–100 | 20 | |
Response 200:
`{ "data": [ { "id": 1, "name": "Ani", "major_code": "TKJ", "created_at": "2026-12-06T10:00:00Z" } ], "meta": { "current_page": 1, "last_page": 3, "per_page": 20, "total": 55 } }`
Error:
- 401 `{ "message": "Unauthenticated." }`
- 403 `{ "message": "Tidak diizinkan." }` (bukan guru/admin; dicek sebelum validasi)
- 422 `{ "message": "Jumlah per halaman maksimal 100.", "errors": { "per_page": ["Jumlah per halaman maksimal 100."] } }` (nilai query tidak valid)
Tiap error ditulis sebagai JSON lengkap; mock test frontend menyalin JSON ini persis. Angka hitungan di mock (total, rata-rata, jumlah) harus cocok dengan data mock itu menurut aturan kontrak.
Parameter atau field yang tidak ada di tabel ini tidak boleh dipakai backend maupun frontend. Perlu berubah → perbarui kontrak ini dulu.

## Fitur berkelompok (hanya bila plan memuat 2–3 fitur)
Ulangi bagian Kriteria terima, Task, dan Kontrak API per fitur (judul `## F06 …`, `## F07 …`), lalu:
| Fitur | File/folder yang disentuh |
|---|---|
| F06 | `apps/api/app/Http/Controllers/StudentController.php`, `apps/web/src/pages/Students.tsx`, `routes/api.php` (1 baris) |
| F07 | `apps/api/app/Http/Controllers/MajorController.php`, `apps/web/src/pages/Majors.tsx`, `routes/api.php` (1 baris) |
File yang sama di dua fitur hanya boleh berupa tambahan baris kecil (route, menu); selebihnya → jangan dikelompokkan.
