<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BarangTemuanDummySeeder extends Seeder
{
    /**
     * Isi data dummy penemu dan barang_temuan menggunakan daftar lokasi resmi
     * dari config/lostfound.php untuk pengujian tabel Dashboard / Katalog Publik.
     */
    public function run(): void
    {
        $now = now();

        // 1. Pastikan mahasiswa penemu tersedia (untuk contoh penemu berstatus Mahasiswa)
        DB::table('mahasiswa')->updateOrInsert(
            ['nim' => '225150200111010'],
            [
                'nama' => 'Rizky Maulana',
                'email' => 'rizky.maulana@student.ub.ac.id',
                'prodi' => 'Teknik Informatika',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        );

        // 2. Data penemu (Cleaning Service & Mahasiswa)
        $penemuCs = DB::table('penemu')
            ->where('nama_penemu', 'Pak Slamet')
            ->where('status_penemu', 'Cleaning Service')
            ->first();

        $idPenemuCs = $penemuCs
            ? (int) $penemuCs->id_penemu
            : (int) DB::table('penemu')->insertGetId([
                'nim' => null,
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => 'Cleaning Service',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        $penemuMhs = DB::table('penemu')
            ->where('nim', '225150200111010')
            ->where('status_penemu', 'Mahasiswa')
            ->first();

        $idPenemuMhs = $penemuMhs
            ? (int) $penemuMhs->id_penemu
            : (int) DB::table('penemu')->insertGetId([
                'nim' => '225150200111010',
                'nama_penemu' => 'Rizky Maulana',
                'status_penemu' => 'Mahasiswa',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        // 3. Daftar dummy barang_temuan mencakup seluruh lokasi di config/lostfound.php:
        //    Gedung F, Gedung G, Gedung A, Junction, Gedung RV, GKM, Kantin
        $daftarBarang = [
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-tumbler.jpg',
                'deskripsi_singkat' => 'Tumbler hitam stainless 500ml',
                'ciri_khusus' => 'Ada stiker biru FILKOM di bagian bawah',
                'lokasi_ditemukan' => 'Gedung F',
                'waktu_ditemukan' => $now->copy()->subDays(2)->setTime(9, 15),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-charger.jpg',
                'deskripsi_singkat' => 'Charger laptop USB-C 65W putih',
                'ciri_khusus' => 'Kabel dililit selotip kuning dekat colokan',
                'lokasi_ditemukan' => 'Gedung RV',
                'waktu_ditemukan' => $now->copy()->subDay()->setTime(13, 40),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuMhs,
                'foto_barang' => 'barang/dummy-dompet.jpg',
                'deskripsi_singkat' => 'Dompet kulit coklat berisi KTM',
                'ciri_khusus' => 'Ada gantungan kecil bertuliskan UB di resleting',
                'lokasi_ditemukan' => 'Kantin',
                'waktu_ditemukan' => $now->copy()->subDays(3)->setTime(12, 10),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuMhs,
                'foto_barang' => 'barang/dummy-payung.jpg',
                'deskripsi_singkat' => 'Payung lipat otomatis warna biru dongker',
                'ciri_khusus' => 'Gagang kayu ada inisial huruf R dengan spidol perak',
                'lokasi_ditemukan' => 'Gedung G',
                'waktu_ditemukan' => $now->copy()->subHours(20),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-kacamata.jpg',
                'deskripsi_singkat' => 'Kacamata frame bulat metal hitam beserta kotak',
                'ciri_khusus' => 'Di dalam kotak terdapat kain lap abu-abu bertuliskan Optik Seis',
                'lokasi_ditemukan' => 'Gedung A',
                'waktu_ditemukan' => $now->copy()->subHours(14),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuMhs,
                'foto_barang' => 'barang/dummy-kalkulator.jpg',
                'deskripsi_singkat' => 'Kalkulator ilmiah Casio FX-991EX hitam putih',
                'ciri_khusus' => 'Tutup geser belakang ditempel label nama kecil yang setengah terkelupas',
                'lokasi_ditemukan' => 'Junction',
                'waktu_ditemukan' => $now->copy()->subHours(9),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-kunci.jpg',
                'deskripsi_singkat' => 'Kunci motor Honda dengan gantungan karet merah',
                'ciri_khusus' => 'Terdapat 1 anak kunci kamar kos bernomor 12 pada ring yang sama',
                'lokasi_ditemukan' => 'GKM',
                'waktu_ditemukan' => $now->copy()->subHours(5),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-jaket.jpg',
                'deskripsi_singkat' => 'Jaket hoodie abu-abu polos ukuran L',
                'ciri_khusus' => 'Kantong depan sebelah kanan berisi gantungan pin biru kecil',
                'lokasi_ditemukan' => 'Gedung F',
                'waktu_ditemukan' => $now->copy()->subHours(2),
                'status_barang' => 'Tersimpan',
            ],
            [
                'id_penemu' => $idPenemuCs,
                'foto_barang' => 'barang/dummy-topi-arsip.jpg',
                'deskripsi_singkat' => 'Topi baseball hitam polos',
                'ciri_khusus' => 'Pengait belakang berbahan besi kusam',
                'lokasi_ditemukan' => 'GKM',
                'waktu_ditemukan' => $now->copy()->subMonths(2),
                'status_barang' => 'Tidak Diklaim',
                'tindak_lanjut' => 'Disimpan di gudang arsip pos keamanan',
                'tanggal_tindak_lanjut' => $now->copy()->subDays(5)->toDateString(),
            ],
        ];

        foreach ($daftarBarang as $item) {
            $existing = DB::table('barang_temuan')
                ->where('deskripsi_singkat', $item['deskripsi_singkat'])
                ->first();

            if ($existing) {
                // Sinkronkan lokasi_ditemukan tanpa mengubah status_barang (agar barang Dikembalikan tetap aman)
                DB::table('barang_temuan')
                    ->where('id_barang', $existing->id_barang)
                    ->update([
                        'lokasi_ditemukan' => $item['lokasi_ditemukan'],
                        'updated_at' => $now,
                    ]);
            } else {
                DB::table('barang_temuan')->insert([
                    'id_penemu' => $item['id_penemu'],
                    'foto_barang' => $item['foto_barang'],
                    'deskripsi_singkat' => $item['deskripsi_singkat'],
                    'ciri_khusus' => $item['ciri_khusus'],
                    'lokasi_ditemukan' => $item['lokasi_ditemukan'],
                    'waktu_ditemukan' => $item['waktu_ditemukan'],
                    'status_barang' => $item['status_barang'],
                    'tindak_lanjut' => $item['tindak_lanjut'] ?? null,
                    'tanggal_tindak_lanjut' => $item['tanggal_tindak_lanjut'] ?? null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }
}
