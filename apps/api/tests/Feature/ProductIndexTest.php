<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductIndexTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['filesystems.default' => 'public']);
    }

    public function test_daftar_kosong_mengembalikan_meta_bawaan(): void
    {
        $this->getJson('/api/products')
            ->assertOk()
            ->assertExactJson([
                'data' => [],
                'meta' => ['current_page' => 1, 'last_page' => 1, 'per_page' => 10, 'total' => 0],
            ]);
    }

    public function test_bentuk_response_sesuai_kontrak(): void
    {
        Storage::fake('public');
        $p = Product::factory()->create([
            'code' => 'PRD-001', 'name' => 'Kopi', 'price' => 45000, 'stock' => 12, 'photo_path' => 'products/a.jpg',
        ]);

        $this->getJson('/api/products')
            ->assertOk()
            ->assertExactJson([
                'data' => [[
                    'id' => $p->id,
                    'code' => 'PRD-001',
                    'name' => 'Kopi',
                    'price' => '45000.00',
                    'stock' => 12,
                    'photo_url' => url('/storage/products/a.jpg'),
                ]],
                'meta' => ['current_page' => 1, 'last_page' => 1, 'per_page' => 10, 'total' => 1],
            ]);
    }

    public function test_tanpa_foto_photo_url_null_dan_harga_desimal(): void
    {
        Product::factory()->create(['price' => 1234.5, 'photo_path' => null]);

        $this->getJson('/api/products')
            ->assertJsonPath('data.0.photo_url', null)
            ->assertJsonPath('data.0.price', '1234.50');
    }

    public function test_terbaru_di_atas(): void
    {
        $lama = Product::factory()->create(['created_at' => now()->subDay()]);
        $baru = Product::factory()->create(['created_at' => now()]);

        $this->getJson('/api/products')
            ->assertJsonPath('data.0.id', $baru->id)
            ->assertJsonPath('data.1.id', $lama->id);
    }

    public function test_created_at_sama_urut_id_terbesar_dulu_tanpa_baris_ganda(): void
    {
        $waktu = now()->startOfSecond();
        Product::factory()->count(15)->create(['created_at' => $waktu]);

        $hal1 = $this->getJson('/api/products?page=1&per_page=10')->json('data');
        $hal2 = $this->getJson('/api/products?page=2&per_page=10')->json('data');

        $ids = array_column(array_merge($hal1, $hal2), 'id');
        $this->assertCount(15, $ids);
        $this->assertCount(15, array_unique($ids));
        $urut = $ids;
        rsort($urut);
        $this->assertSame($urut, $ids);
    }

    public function test_per_page_dan_meta(): void
    {
        Product::factory()->count(30)->create();

        $this->getJson('/api/products?per_page=25&page=2')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta', ['current_page' => 2, 'last_page' => 2, 'per_page' => 25, 'total' => 30]);
    }

    public function test_halaman_lewat_batas_mengembalikan_data_kosong(): void
    {
        Product::factory()->count(3)->create();

        $this->getJson('/api/products?page=999')
            ->assertOk()
            ->assertJsonPath('data', [])
            ->assertJsonPath('meta.current_page', 999)
            ->assertJsonPath('meta.total', 3);
    }

    public function test_halaman_sangat_besar_tetap_data_kosong(): void
    {
        Product::factory()->count(3)->create();

        foreach (['1000000000000000000', (string) PHP_INT_MAX] as $page) {
            $this->getJson('/api/products?page='.$page)
                ->assertOk()
                ->assertJsonPath('data', [])
                ->assertJsonPath('meta.total', 3);
        }
    }

    public function test_photo_url_mengikuti_disk_bawaan(): void
    {
        config(['filesystems.default' => 'foto', 'filesystems.disks.foto' => [
            'driver' => 'local', 'root' => storage_path('framework/testing'), 'url' => 'https://foto.test',
        ]]);
        Product::factory()->create(['photo_path' => 'products/a.jpg']);

        $this->getJson('/api/products')->assertJsonPath('data.0.photo_url', 'https://foto.test/products/a.jpg');
    }

    public function test_photo_url_tetap_absolut_bila_app_url_kosong(): void
    {
        config(['filesystems.default' => 'foto', 'filesystems.disks.foto' => [
            'driver' => 'local', 'root' => storage_path('framework/testing'), 'url' => '/storage',
        ]]);
        Product::factory()->create(['photo_path' => 'products/a.jpg']);

        $this->getJson('http://api.test/api/products')
            ->assertJsonPath('data.0.photo_url', 'http://api.test/storage/products/a.jpg');
    }

    public function test_error_api_selalu_json_tanpa_header_accept(): void
    {
        $this->get('/api/products?per_page=20')
            ->assertStatus(422)
            ->assertJsonPath('message', 'Jumlah per halaman harus 10, 25, atau 50.');
    }

    public function test_dua_isian_salah_pesan_tetap_bahasa_indonesia(): void
    {
        $this->getJson('/api/products?page=0&per_page=20')
            ->assertStatus(422)
            ->assertJsonPath('message', 'Nomor halaman minimal 1.');
    }

    public function test_per_page_tidak_valid_422(): void
    {
        $this->getJson('/api/products?per_page=20')
            ->assertStatus(422)
            ->assertExactJson([
                'message' => 'Jumlah per halaman harus 10, 25, atau 50.',
                'errors' => ['per_page' => ['Jumlah per halaman harus 10, 25, atau 50.']],
            ]);
    }

    public function test_page_tidak_valid_422(): void
    {
        foreach (['0', '-1', 'abc'] as $nilai) {
            $this->getJson('/api/products?page='.$nilai)
                ->assertStatus(422)
                ->assertExactJson([
                    'message' => 'Nomor halaman minimal 1.',
                    'errors' => ['page' => ['Nomor halaman minimal 1.']],
                ]);
        }
    }
}
