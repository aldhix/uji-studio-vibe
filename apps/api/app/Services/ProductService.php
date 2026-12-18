<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Pagination\LengthAwarePaginator;

class ProductService
{
    public const PER_PAGE_OPTIONS = [10, 25, 50];

    public const DEFAULT_PER_PAGE = 10;

    /** @return LengthAwarePaginator<int, Product> */
    public function paginate(int $page = 1, int $perPage = self::DEFAULT_PER_PAGE): LengthAwarePaginator
    {
        // Cegah offset melebihi batas integer pada nomor halaman yang sangat besar.
        $page = min($page, intdiv(PHP_INT_MAX, $perPage));

        return Product::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);
    }
}
