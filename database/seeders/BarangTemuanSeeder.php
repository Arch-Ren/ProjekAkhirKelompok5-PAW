<?php

namespace Database\Seeders;

use App\Models\BarangTemuan;
use Illuminate\Database\Seeder;

/**
 * Data contoh untuk screenshot UI.
 * Jalankan: php artisan db:seed --class=BarangTemuanSeeder
 */
class BarangTemuanSeeder extends Seeder
{
    public function run(): void
    {
        BarangTemuan::factory()->count(8)->create();
        BarangTemuan::factory()->count(2)->dikembalikan()->create();
        BarangTemuan::factory()->count(2)->tidakDiklaim()->create();
    }
}
