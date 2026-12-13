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
        $kunci = 'CORS_ALLOWED_ORIGINS';
        $nilai = 'https://a.example.com, https://b.example.com';
        $lama = [getenv($kunci), $_ENV[$kunci] ?? null, $_SERVER[$kunci] ?? null];
        putenv("{$kunci}={$nilai}");
        $_ENV[$kunci] = $nilai;
        $_SERVER[$kunci] = $nilai;

        try {
            $config = require base_path('config/cors.php');
        } finally {
            $lama[0] === false ? putenv($kunci) : putenv("{$kunci}={$lama[0]}");
            if ($lama[1] === null) {
                unset($_ENV[$kunci]);
            } else {
                $_ENV[$kunci] = $lama[1];
            }
            if ($lama[2] === null) {
                unset($_SERVER[$kunci]);
            } else {
                $_SERVER[$kunci] = $lama[2];
            }
        }

        $this->assertSame(['https://a.example.com', 'https://b.example.com'], $config['allowed_origins']);
    }
}
