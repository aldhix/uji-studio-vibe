# Roadmap

Daftar fitur dari analisis PRD/ide. Diisi Claude, satu baris per fitur, urut prioritas.
- No: `F00` = setup project (selalu baris pertama); fitur aplikasi `F01`, `F02`, …; subfitur `F01a`, `F01b`, …; urutan MVP dulu: fitur `MVP:` (alur utama, data contoh) lalu `Kelola:` (setelah owner ketik `MVP oke`)
- Status: `belum` → `sedang` (branch dibuat) → `UAT lokal` (siap diuji owner) → `staging` → `rilis`; `batal` = tidak dikerjakan (baris tetap ada). `staging`/`rilis` diisi otomatis oleh `scripts/promote.sh`.

| No | Fitur | Estimasi | Status | Branch |
|---|---|---|---|---|
| F00 | Setup project: `api` Laravel + MySQL, `web` React + Vite + TypeScript + Tailwind (tema), Playwright, topologi deploy | ±45 menit | staging | feat/F00-setup |
| F01 | MVP: Daftar produk — tabel + thumbnail, skeleton, empty state, pagination server (10/25/50), total data; seeder data contoh | ±60 menit | UAT lokal | feat/F01-daftar-produk |
| F02 | MVP: Pencarian nama/kode produk (dinamis, pesan "tidak ditemukan") | ±30 menit | belum | |
| F03 | MVP: Detail produk (modal) | ±25 menit | belum | |
| F04 | MVP: Tambah produk + upload foto (preview, JPG/PNG/WebP ≤ 2 MB), validasi form, toast | ±60 menit | belum | |
| F05 | MVP: Ubah produk + ganti/hapus foto (foto lama dibersihkan) | ±50 menit | belum | |
| F06 | MVP: Hapus produk dengan dialog konfirmasi (foto ikut dihapus) | ±30 menit | belum | |
