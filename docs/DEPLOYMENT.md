# Deployment

Diisi Claude per project. Owner yang menjalankan; Claude tidak pernah deploy.

Satu-satunya catatan deploy per aplikasi (platform + URL). Staging = push branch staging, production = push `production`.

| Aplikasi | Platform | URL staging | URL production |
|---|---|---|---|
| web | Cloudflare Pages | _(diisi saat setup staging)_ | _(diisi saat rilis)_ |
| api | Laravel Cloud | _(diisi saat setup staging)_ | _(diisi saat rilis)_ |

## Alamat dan variabel

Topologi web + API (A satu domain / B dua layanan): dicatat di `docs/KEPUTUSAN.md`.

Satu-satunya daftar variabel project. Setiap variabel baru: tambah di `.env.example` app + satu baris di sini.

| Variabel | App | Secret? | Diisi di (staging/production) | Staging | Production |
|---|---|---|---|---|---|
| `VITE_API_URL` | web | tidak (publik) | Cloudflare Pages → Variables | URL API staging | URL API production |
| `CORS_ALLOWED_ORIGINS` | api | tidak | Laravel Cloud → Environment variables | URL web staging | URL web production |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` | api | tidak | Laravel Cloud (otomatis dari database) | otomatis | otomatis |
| `DB_PASSWORD` | api | **ya** | Laravel Cloud (otomatis) | _(jangan ditulis)_ | _(jangan ditulis)_ |
| `APP_URL` | api | tidak | Laravel Cloud → Environment variables | URL API staging | URL API production |
| `FILESYSTEM_DISK` | api | tidak | Laravel Cloud (otomatis bila bucket jadi disk bawaan) | otomatis | otomatis |
| `APP_ENV` | api | tidak | Laravel Cloud → Environment variables | `production` | `production` |
| `APP_DEBUG` | api | tidak | Laravel Cloud → Environment variables | `false` | `false` |
| `APP_KEY` | api | **ya** | Laravel Cloud (otomatis) | _(jangan ditulis)_ | _(jangan ditulis)_ |

Lokal: `.env` di folder app, dibuat owner sekali: `cp .env.example .env` (lalu isi nilainya). Nilai secret tidak pernah ditulis di sini atau di repo.

## Langkah manual (bila ada)

Tulis hanya langkah yang tidak otomatis, mis. migrasi database sekali jalan.
Format: langkah bernomor, perintah siap salin, hasil yang benar.

Foto produk di Laravel Cloud (dikerjakan bersama F04, sebelum upload foto dipakai online):
1. Claude: pasang paket `league/flysystem-aws-s3-v3`.
2. Owner: di environment → **Add bucket** → tipe **Laravel Object Storage** → visibilitas **Public** → jadikan disk bawaan (default).
3. Owner: **redeploy** environment. Hasil yang benar: foto tampil di daftar produk.
Sumber: https://laravel.com/cloud/docs/resources/object-storage

Setup staging: lihat `docs/kit/STAGING.md`.
