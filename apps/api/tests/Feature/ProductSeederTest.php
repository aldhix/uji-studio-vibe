<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['filesystems.default' => 'public']);
    }

    public function test_seeder_membuat_60_produk_dengan_kode_berurutan(): void
    {
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(60, Product::count());
        $this->assertSame('PRD-001', Product::orderBy('id')->first()->code);
        $this->assertSame('PRD-060', Product::orderByDesc('id')->first()->code);
        $this->assertGreaterThan(0, Product::where('stock', 0)->count());
        $this->assertGreaterThan(0, Product::whereNotNull('photo_path')->count());
        $this->assertGreaterThan(1, Product::distinct()->count('created_at'));
        foreach (Product::whereNotNull('photo_path')->pluck('photo_path') as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_seeder_dua_kali_tetap_60_dan_tidak_menimpa_data_ubahan(): void
    {
        Storage::fake('public');
        $this->seed(DatabaseSeeder::class);
        Product::where('code', 'PRD-001')->update(['name' => 'Diubah', 'stock' => 99]);

        $this->seed(DatabaseSeeder::class);

        $this->assertSame(60, Product::count());
        $this->assertSame('Diubah', Product::where('code', 'PRD-001')->value('name'));
        $this->assertSame(99, Product::where('code', 'PRD-001')->value('stock'));
    }
}
