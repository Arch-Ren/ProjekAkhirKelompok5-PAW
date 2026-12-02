<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Jalankan seluruh seeder fondasi & data contoh Lost and Found FILKOM
     * sesuai urutan foreign key (akun_admin -> mahasiswa, penemu, barang_temuan -> klaim -> serah_terima).
     */
    public function run(): void
    {
        $this->call([
            AkunAdminSeeder::class,
            BarangTemuanDummySeeder::class,
            KlaimDummySeeder::class,
            SerahTerimaSeeder::class,
        ]);
    }
}
