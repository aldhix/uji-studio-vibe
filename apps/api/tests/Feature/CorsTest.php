<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['cors.allowed_origins' => ['http://localhost:5173', 'https://web.example.com']]);
    }

    public function test_origin_diizinkan_mendapat_header_cors(): void
    {
        $this->getJson('/api/health', ['Origin' => 'http://localhost:5173'])
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_origin_di_luar_daftar_tidak_mendapat_header_cors(): void
    {
        $this->getJson('/api/health', ['Origin' => 'https://jahat.example.org'])
            ->assertOk()
            ->assertHeaderMissing('Access-Control-Allow-Origin');
    }

    public function test_preflight_origin_diizinkan(): void
    {
        $this->options('/api/health', [], [
            'Origin' => 'https://web.example.com',
            'Access-Control-Request-Method' => 'GET',
        ])->assertHeader('Access-Control-Allow-Origin', 'https://web.example.com');
    }

    public function test_daftar_origin_dibaca_dari_env_dipisah_koma(): void
    {
        putenv('CORS_ALLOWED_ORIGINS=https://a.example.com, https://b.example.com');

        try {
            $config = require base_path('config/cors.php');
        } finally {
            putenv('CORS_ALLOWED_ORIGINS');
        }

        $this->assertSame(['https://a.example.com', 'https://b.example.com'], $config['allowed_origins']);
    }
}
