<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'code' => 'PRD-'.fake()->unique()->numerify('######'),
            'name' => fake()->words(3, true),
            'description' => null,
            'price' => fake()->numberBetween(1000, 500000),
            'stock' => fake()->numberBetween(0, 100),
            'photo_path' => null,
        ];
    }
}
