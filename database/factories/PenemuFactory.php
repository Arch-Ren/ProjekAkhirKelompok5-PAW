<?php

namespace Database\Factories;

use App\Models\Penemu;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Penemu>
 */
class PenemuFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nim' => null,
            'nama_penemu' => fake()->name(),
            'status_penemu' => 'Cleaning Service',
        ];
    }
}
