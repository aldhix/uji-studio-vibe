<?php

/*
| Origin web yang boleh memanggil API. Diisi lewat CORS_ALLOWED_ORIGINS
| (dipisah koma), mis. "http://localhost:5173,https://web.example.com".
| Kosong = tidak ada origin yang diizinkan.
*/
return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173'))
    ))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
