<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class ProductSeeder extends Seeder
{
    private const FOTO_JUMLAH = 5;

    /** @var list<array{string, int}> nama dan harga */
    private const KATALOG = [
        ['Kopi Arabika Gayo 250g', 68000], ['Kopi Robusta Lampung 250g', 45000], ['Teh Melati Celup 25 pcs', 12500],
        ['Gula Pasir 1kg', 17500], ['Minyak Goreng 2L', 38000], ['Beras Pandan Wangi 5kg', 78000],
        ['Tepung Terigu Segitiga 1kg', 14000], ['Telur Ayam 1kg', 29000], ['Mie Instan Goreng', 3500],
        ['Kecap Manis 600ml', 24000], ['Saus Sambal 340ml', 11000], ['Garam Dapur 500g', 6000],
        ['Susu UHT Cokelat 1L', 19500], ['Susu Kental Manis 370g', 13500], ['Sabun Mandi Cair 450ml', 28500],
        ['Sampo Anti Ketombe 170ml', 26000], ['Pasta Gigi 190g', 15500], ['Sikat Gigi Lembut', 9000],
        ['Deterjen Bubuk 800g', 21000], ['Pewangi Pakaian 900ml', 17000], ['Pembersih Lantai 800ml', 16500],
        ['Tisu Wajah 250 lembar', 14500], ['Tisu Gulung 10 roll', 32000], ['Air Mineral 600ml', 3500],
        ['Air Mineral Galon 19L', 21000], ['Sirup Markisa 460ml', 22500], ['Biskuit Kelapa 300g', 12000],
        ['Keripik Singkong Balado', 10500], ['Kacang Garing 200g', 13000], ['Cokelat Batang 80g', 16000],
        ['Roti Tawar Gandum', 18500], ['Selai Kacang 340g', 27500], ['Madu Hutan 500ml', 85000],
        ['Sarden Kaleng 155g', 11500], ['Kornet Sapi 198g', 26500], ['Bumbu Nasi Goreng', 2500],
        ['Santan Kemasan 200ml', 7500], ['Cabai Bubuk 100g', 15000], ['Lada Hitam Bubuk 50g', 9500],
        ['Kunyit Bubuk 50g', 7000], ['Buku Tulis 38 lembar', 4500], ['Pulpen Gel Hitam', 3000],
        ['Pensil 2B Isi 12', 18000], ['Penghapus Putih', 2500], ['Spidol Papan Tulis', 8500],
        ['Kertas HVS A4 500 lembar', 52000], ['Lakban Bening 48mm', 11000], ['Gunting Serbaguna', 14500],
        ['Baterai AA Isi 4', 24000], ['Lampu LED 9 Watt', 19500], ['Kabel USB Tipe C 1m', 35000],
        ['Colokan Listrik 4 Lubang', 58000], ['Payung Lipat', 45500], ['Ember Plastik 10L', 23000],
        ['Gayung Plastik', 6500], ['Sapu Ijuk', 21500], ['Kain Pel Microfiber', 17500],
        ['Kantong Sampah 20 pcs', 9500], ['Toples Kaca 1L', 28000], ['Spons Cuci Piring 3 pcs', 8000],
    ];

    public function run(): void
    {
        $this->salinFoto();

        foreach (self::KATALOG as $i => [$nama, $harga]) {
            $nomor = $i + 1;
            $kode = sprintf('PRD-%03d', $nomor);

            Product::firstOrCreate(['code' => $kode], [
                'name' => $nama,
                'price' => $harga,
                'stock' => $nomor % 7 === 0 ? 0 : (($nomor * 13) % 90) + 5,
                'photo_path' => $nomor % 3 === 0
                    ? 'products/contoh-'.((intdiv($nomor, 3) % self::FOTO_JUMLAH) + 1).'.jpg'
                    : null,
                'created_at' => now()->subHours(60 - $nomor)->startOfMinute(),
                'updated_at' => now(),
            ]);
        }
    }

    private function salinFoto(): void
    {
        $disk = Storage::disk('public');

        for ($n = 1; $n <= self::FOTO_JUMLAH; $n++) {
            $tujuan = "products/contoh-$n.jpg";
            if (! $disk->exists($tujuan)) {
                $disk->put($tujuan, File::get(__DIR__."/images/contoh-$n.jpg"));
            }
        }
    }
}
