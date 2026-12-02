<?php

namespace Database\Seeders;

use App\Models\Klaim;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KlaimDummySeeder extends Seeder
{
    /**
     * Isi data dummy klaim (termasuk status Disetujui) beserta data induk minimal
     * (mahasiswa, penemu, barang_temuan) untuk menguji halaman /admin/klaim
     * dan sinkronisasi ke /admin/serah-terima.
     */
    public function run(): void
    {
        $now = now();

        // 1. Data induk mahasiswa (FK untuk klaim.nim_pengklaim & serah_terima.nim_pengambil)
        $mahasiswaList = [
            [
                'nim' => '235150200111001',
                'nama' => 'Budi Santoso',
                'email' => 'budi.santoso@student.ub.ac.id',
                'prodi' => 'Teknik Informatika',
            ],
            [
                'nim' => '235150400111002',
                'nama' => 'Siti Rahmawati',
                'email' => 'siti.rahmawati@student.ub.ac.id',
                'prodi' => 'Sistem Informasi',
            ],
            [
                'nim' => '235150600111003',
                'nama' => 'Andi Pratama',
                'email' => 'andi.pratama@student.ub.ac.id',
                'prodi' => 'Teknologi Informasi',
            ],
            [
                'nim' => '235150700111004',
                'nama' => 'Dewi Lestari',
                'email' => 'dewi.lestari@student.ub.ac.id',
                'prodi' => 'Pendidikan Teknologi Informasi',
            ],
        ];

        foreach ($mahasiswaList as $mhs) {
            DB::table('mahasiswa')->updateOrInsert(
                ['nim' => $mhs['nim']],
                [
                    'nama' => $mhs['nama'],
                    'email' => $mhs['email'],
                    'prodi' => $mhs['prodi'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            );
        }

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
        $upsertBarang = function (array $item) use ($idPenemu, $now): int {
            $existing = DB::table('barang_temuan')
                ->where('deskripsi_singkat', $item['deskripsi_singkat'])
                ->first();

            if ($existing) {
                return (int) $existing->id_barang;
            }

            return (int) DB::table('barang_temuan')->insertGetId([
                'id_penemu' => $idPenemu,
                'foto_barang' => $item['foto_barang'],
                'deskripsi_singkat' => $item['deskripsi_singkat'],
                'ciri_khusus' => $item['ciri_khusus'],
                'lokasi_ditemukan' => $item['lokasi_ditemukan'],
                'waktu_ditemukan' => $item['waktu_ditemukan'],
                'status_barang' => 'Tersimpan',
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        };

        $idBarang1 = $upsertBarang([
            'foto_barang' => 'barang/dummy-tumbler.jpg',
            'deskripsi_singkat' => 'Tumbler hitam stainless 500ml',
            'ciri_khusus' => 'Ada stiker biru FILKOM di bagian bawah',
            'lokasi_ditemukan' => 'Gedung F',
            'waktu_ditemukan' => $now->copy()->subDays(2),
        ]);

        $idBarang2 = $upsertBarang([
            'foto_barang' => 'barang/dummy-charger.jpg',
            'deskripsi_singkat' => 'Charger laptop USB-C 65W putih',
            'ciri_khusus' => 'Kabel dililit selotip kuning dekat colokan',
            'lokasi_ditemukan' => 'Gedung RV',
            'waktu_ditemukan' => $now->copy()->subDays(1),
        ]);

        $idBarang3 = $upsertBarang([
            'foto_barang' => 'barang/dummy-dompet.jpg',
            'deskripsi_singkat' => 'Dompet kulit coklat berisi KTM',
            'ciri_khusus' => 'Ada gantungan kecil bertuliskan UB di resleting',
            'lokasi_ditemukan' => 'Kantin',
            'waktu_ditemukan' => $now->copy()->subDays(3),
        ]);

        $idBarang4 = $upsertBarang([
            'foto_barang' => 'barang/dummy-mouse.jpg',
            'deskripsi_singkat' => 'Mouse wireless Logitech M331 hitam',
            'ciri_khusus' => 'Stiker angka 7 di bagian bawah tutup baterai',
            'lokasi_ditemukan' => 'Gedung G',
            'waktu_ditemukan' => $now->copy()->subDays(2),
        ]);

        // 4. Data dummy klaim (Diajukan, Ditolak, dan 2 Disetujui siap untuk Serah Terima)
        // Gunakan firstOrCreate agar menjalankan db:seed ulang tidak menimpa status klaim hasil pengujian.
        Klaim::firstOrCreate(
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

        Klaim::firstOrCreate(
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

        // Gunakan firstOrCreate agar jika sudah diproses Serah Terima (status Dikembalikan),
        // menjalankan seeder ulang tidak menimpa status Dikembalikan menjadi Disetujui lagi.
        Klaim::firstOrCreate(
            ['kode_klaim' => 'KLM-000003'],
            [
                'id_barang' => $idBarang3,
                'nim_pengklaim' => '235150600111003',
                'deskripsi_ciri' => 'Dompet kulit coklat dengan gantungan kecil bertuliskan UB di resleting dan KTM atas nama Andi Pratama.',
                'foto_bukti' => 'klaim/dummy-bukti-3.jpg',
                'tanggal_klaim' => $now->copy()->subDays(2)->toDateString(),
                'status_klaim' => Klaim::STATUS_DISETUJUI,
                'alasan_penolakan' => null,
            ],
        );

        Klaim::firstOrCreate(
            ['kode_klaim' => 'KLM-000004'],
            [
                'id_barang' => $idBarang4,
                'nim_pengklaim' => '235150700111004',
                'deskripsi_ciri' => 'Mouse Logitech M331 warna hitam dengan stiker angka 7 di bagian bawah tutup baterai.',
                'foto_bukti' => 'klaim/dummy-bukti-4.jpg',
                'tanggal_klaim' => $now->copy()->subDay()->toDateString(),
                'status_klaim' => Klaim::STATUS_DISETUJUI,
                'alasan_penolakan' => null,
            ],
        );
    }
}
