# PRD – Product Management

## 1. Deskripsi Aplikasi

Aplikasi berbasis web untuk mengelola data produk atau barang dengan fitur CRUD (Create, Read, Update, Delete), upload foto, pencarian, dan pagination. Aplikasi dapat diakses langsung tanpa fitur login atau registrasi.

## 2. Technology Stack

| Komponen | Teknologi |
|---|---|
| Frontend | ReactJS + Vite |
| Backend | Laravel REST API |
| Database | MySQL |
| Styling | Tailwind CSS |
| Penyimpanan foto | Laravel Local Storage |
| Arsitektur | Decoupled (Frontend dan Backend terpisah) |

## 3. Fitur Utama

### 3.1. Pengelolaan Produk

- Menampilkan daftar produk.
- Menambahkan produk baru.
- Melihat detail produk.
- Mengubah data produk.
- Menghapus produk dengan konfirmasi.
- Upload, mengganti, dan menghapus foto produk.
- Menampilkan preview foto sebelum disimpan.

### 3.2. Pencarian

- Pencarian berdasarkan nama dan kode produk.
- Menampilkan hasil pencarian secara dinamis.
- Menampilkan informasi apabila produk tidak ditemukan.

### 3.3. Pagination

- Menampilkan data menggunakan server-side pagination.
- Pilihan jumlah data per halaman: 10, 25, dan 50.
- Navigasi halaman sebelumnya, berikutnya, dan nomor halaman.
- Menampilkan total jumlah data.

## 4. Data Produk

| Field | Tipe Data | Ketentuan |
|---|---|---|
| ID | Integer | Otomatis |
| Kode produk | String | Wajib, unik |
| Nama produk | String | Wajib |
| Deskripsi | Text | Opsional |
| Harga | Decimal | Wajib |
| Stok | Integer | Wajib, minimal 0 |
| Foto | Image | JPG, PNG, WebP, maksimal 2 MB |
| Created At | Timestamp | Otomatis |
| Updated At | Timestamp | Otomatis |

## 5. REST API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/products` | Daftar, pencarian, dan pagination |
| GET | `/api/products/{id}` | Detail produk |
| POST | `/api/products` | Tambah produk |
| PUT/PATCH | `/api/products/{id}` | Ubah produk |
| DELETE | `/api/products/{id}` | Hapus produk |

## 6. UI/UX

Menggunakan desain **dashboard profesional, modern, minimalis, dan responsif**.

- Tabel produk dengan thumbnail foto.
- Search bar dan tombol tambah produk.
- Form tambah dan edit produk.
- Modal detail produk.
- Dialog konfirmasi penghapusan.
- Toast notification berhasil atau gagal.
- Skeleton loading.
- Empty state.
- Validasi form dan pesan kesalahan.
- Tampilan responsif untuk desktop, tablet, dan smartphone.

## 7. Ketentuan Aplikasi

- Frontend dan backend dikembangkan secara terpisah.
- Seluruh komunikasi data melalui REST API.
- Pencarian dan pagination diproses oleh backend.
- Foto lama dibersihkan ketika diganti atau produk dihapus.
- Tidak menggunakan autentikasi, login, registrasi, maupun role pengguna.
- Pengembangan dan pengujian dilakukan di lingkungan lokal terlebih dahulu.

**Catatan:** MySQL, Tailwind CSS, batas ukuran foto, dan pengujian lokal merupakan rekomendasi default. Karena tidak memiliki autentikasi, aplikasi sebaiknya tidak langsung dipublikasikan dengan akses CRUD terbuka ke internet.
