<?php

namespace Database\Factories;

use App\Models\BarangTemuan;
use App\Models\Penemu;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BarangTemuan>
 */
class BarangTemuanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'id_penemu' => Penemu::factory(),
            'foto_barang' => 'barang-temuan/contoh.jpg',
            'deskripsi_singkat' => fake()->sentence(4),
            'ciri_khusus' => null,
            'lokasi_ditemukan' => fake()->randomElement(['Ruang F4.6', 'Koridor Gedung F lt. 2', 'Kantin FILKOM', 'Parkiran Gedung F', 'Musala FILKOM']),
            'waktu_ditemukan' => now()->subDays(fake()->numberBetween(0, 20)),
            'status_barang' => 'Tersimpan',
        ];
    }

    public function dikembalikan(): static
    {
        return $this->state(['status_barang' => 'Dikembalikan']);
    }

    public function tidakDiklaim(): static
    {
        return $this->state([
            'status_barang' => 'Tidak Diklaim',
            'tindak_lanjut' => 'Diserahkan ke bagian umum fakultas',
            'tanggal_tindak_lanjut' => now()->toDateString(),
        ]);
    }
}
