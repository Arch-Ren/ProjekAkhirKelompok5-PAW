<?php

namespace Database\Seeders;

use App\Models\Klaim;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KlaimDummySeeder extends Seeder
{
    /**
     * Isi 2 data dummy klaim beserta data induk minimal (mahasiswa, penemu, barang_temuan)
     * untuk menguji tampilan Read tabel di halaman /admin/klaim.
     */
    public function run(): void
    {
        $now = now();

        // 1. Data induk mahasiswa (FK untuk klaim.nim_pengklaim)
        DB::table('mahasiswa')->updateOrInsert(
            ['nim' => '235150200111001'],
            [
                'nama' => 'Budi Santoso',
                'email' => 'budi.santoso@student.ub.ac.id',
                'prodi' => 'Teknik Informatika',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        );

        DB::table('mahasiswa')->updateOrInsert(
            ['nim' => '235150400111002'],
            [
                'nama' => 'Siti Rahmawati',
                'email' => 'siti.rahmawati@student.ub.ac.id',
                'prodi' => 'Sistem Informasi',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        );

        // 2. Data induk penemu (FK untuk barang_temuan.id_penemu)
        $penemu = DB::table('penemu')
            ->where('nama_penemu', 'Pak Slamet')
            ->where('status_penemu', 'Cleaning Service')
            ->first();

        $idPenemu = $penemu
            ? $penemu->id_penemu
            : DB::table('penemu')->insertGetId([
                'nim' => null,
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => 'Cleaning Service',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        // 3. Data induk barang_temuan (FK untuk klaim.id_barang)
        $barang1 = DB::table('barang_temuan')
            ->where('deskripsi_singkat', 'Tumbler hitam stainless 500ml')
            ->first();

        $idBarang1 = $barang1
            ? $barang1->id_barang
            : DB::table('barang_temuan')->insertGetId([
                'id_penemu' => $idPenemu,
                'foto_barang' => 'barang/dummy-tumbler.jpg',
                'deskripsi_singkat' => 'Tumbler hitam stainless 500ml',
                'ciri_khusus' => 'Ada stiker biru FILKOM di bagian bawah',
                'lokasi_ditemukan' => 'Gedung F Lantai 1',
                'waktu_ditemukan' => $now->copy()->subDays(2),
                'status_barang' => 'Tersimpan',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        $barang2 = DB::table('barang_temuan')
            ->where('deskripsi_singkat', 'Charger laptop USB-C 65W putih')
            ->first();

        $idBarang2 = $barang2
            ? $barang2->id_barang
            : DB::table('barang_temuan')->insertGetId([
                'id_penemu' => $idPenemu,
                'foto_barang' => 'barang/dummy-charger.jpg',
                'deskripsi_singkat' => 'Charger laptop USB-C 65W putih',
                'ciri_khusus' => 'Kabel dililit selotip kuning dekat colokan',
                'lokasi_ditemukan' => 'Perpustakaan FILKOM',
                'waktu_ditemukan' => $now->copy()->subDays(1),
                'status_barang' => 'Tersimpan',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        // 4. Dua data dummy klaim
        Klaim::updateOrCreate(
            ['kode_klaim' => 'KLM-000001'],
            [
                'id_barang' => $idBarang1,
                'nim_pengklaim' => '235150200111001',
                'deskripsi_ciri' => 'Tumbler hitam dengan stiker biru FILKOM di bagian bawah dan goresan kecil di tutup.',
                'foto_bukti' => 'klaim/dummy-bukti-1.jpg',
                'tanggal_klaim' => $now->copy()->subDay()->toDateString(),
                'status_klaim' => Klaim::STATUS_DIAJUKAN,
                'alasan_penolakan' => null,
            ],
        );

        Klaim::updateOrCreate(
            ['kode_klaim' => 'KLM-000002'],
            [
                'id_barang' => $idBarang2,
                'nim_pengklaim' => '235150400111002',
                'deskripsi_ciri' => 'Charger USB-C warna putih polos tanpa tanda khusus pada kabel.',
                'foto_bukti' => 'klaim/dummy-bukti-2.jpg',
                'tanggal_klaim' => $now->toDateString(),
                'status_klaim' => Klaim::STATUS_DITOLAK,
                'alasan_penolakan' => 'Ciri kabel tidak sesuai dengan barang yang ditemukan.',
            ],
        );
    }
}
