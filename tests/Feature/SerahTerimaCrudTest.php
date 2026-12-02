<?php

namespace Tests\Feature;

use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Mahasiswa;
use App\Models\SerahTerima;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Pengujian Create & Read (tanpa Update/Delete) bagian AMH: Serah Terima + Dashboard.
 */
class SerahTerimaCrudTest extends TestCase
{
    use RefreshDatabase;

    private function buatKlaimDenganStatus(string $status, string $kode, string $nim): Klaim
    {
        $mhs = Mahasiswa::firstOrCreate(
            ['nim' => $nim],
            [
                'nama' => 'Mahasiswa '.$nim,
                'email' => $nim.'@student.ub.ac.id',
                'prodi' => 'Sistem Informasi',
            ],
        );

        $barang = BarangTemuan::factory()->create([
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        return Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => $kode,
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ciri khusus lengkap untuk uji serah terima.',
            'foto_bukti' => 'klaim/bukti.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => $status,
        ]);
    }

    public function test_amh_serah_terima_hanya_memiliki_create_dan_read_tanpa_edit_atau_hapus(): void
    {
        $this->assertTrue(Route::has('admin.serah-terima.index'));
        $this->assertTrue(Route::has('admin.serah-terima.create'));
        $this->assertTrue(Route::has('admin.serah-terima.store'));
        $this->assertTrue(Route::has('admin.serah-terima.show'));

        $this->assertFalse(Route::has('admin.serah-terima.edit'));
        $this->assertFalse(Route::has('admin.serah-terima.update'));
        $this->assertFalse(Route::has('admin.serah-terima.destroy'));
    }

    public function test_amh_create_dan_read_serah_terima_mengubah_status_klaim_dan_barang_dikembalikan(): void
    {
        $admin = AkunAdmin::factory()->create();
        $klaimDisetujui = $this->buatKlaimDenganStatus(Klaim::STATUS_DISETUJUI, 'KLM-AMH001', '235150400111011');
        $klaimDiajukan = $this->buatKlaimDenganStatus(Klaim::STATUS_DIAJUKAN, 'KLM-AMH002', '235150400111012');

        // Form Create hanya menampilkan klaim Disetujui yang belum diserahterimakan
        $this->actingAs($admin)
            ->get(route('admin.serah-terima.create', ['klaim' => $klaimDisetujui->id_klaim]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SerahTerima/Create')
                ->has('klaimDisetujui', 1)
                ->where('klaimDisetujui.0.id_klaim', $klaimDisetujui->id_klaim)
                ->where('metodeOptions', SerahTerima::METODE_OPTIONS)
            );

        // Tolak simpan serah terima untuk klaim yang masih Diajukan
        $this->actingAs($admin)
            ->from(route('admin.serah-terima.create'))
            ->post(route('admin.serah-terima.store'), [
                'id_klaim' => $klaimDiajukan->id_klaim,
                'nim_pengambil' => $klaimDiajukan->nim_pengklaim,
                'metode_validasi' => SerahTerima::METODE_KTM,
                'waktu_serah_terima' => now()->format('Y-m-d H:i:s'),
            ])
            ->assertSessionHasErrors('id_klaim');

        // Simpan serah terima valid (Scan KTM)
        $response = $this->actingAs($admin)
            ->post(route('admin.serah-terima.store'), [
                'id_klaim' => $klaimDisetujui->id_klaim,
                'nim_pengambil' => $klaimDisetujui->nim_pengklaim,
                'metode_validasi' => SerahTerima::METODE_KTM,
                'waktu_serah_terima' => now()->format('Y-m-d H:i:s'),
            ]);

        $serah = SerahTerima::query()->firstOrFail();
        $response
            ->assertRedirect(route('admin.serah-terima.show', $serah->id_serah_terima))
            ->assertSessionHas('success');

        $this->assertSame(SerahTerima::METODE_KTM, $serah->metode_validasi);
        $this->assertSame(Klaim::STATUS_DIKEMBALIKAN, $klaimDisetujui->fresh()->status_klaim);
        $this->assertSame(BarangTemuan::STATUS_DIKEMBALIKAN, $klaimDisetujui->barangTemuan->fresh()->status_barang);
        $this->assertNull(
            DB::table('v_katalog_publik')->where('id_barang', $klaimDisetujui->id_barang)->first(),
        );

        // Read Index (+ pencarian q) & Read Show (bukti serah terima)
        $this->actingAs($admin)
            ->get(route('admin.serah-terima.index', ['q' => 'KLM-AMH001']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SerahTerima/Index')
                ->has('serahTerima.data', 1)
                ->where('serahTerima.data.0.kode_klaim', 'KLM-AMH001')
            );

        $this->actingAs($admin)
            ->get(route('admin.serah-terima.show', $serah))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SerahTerima/Show')
                ->where('serahTerima.id_serah_terima', $serah->id_serah_terima)
                ->where('serahTerima.metode_validasi', SerahTerima::METODE_KTM)
            );

        // Tolak serah terima ganda pada klaim yang sama
        $this->actingAs($admin)
            ->from(route('admin.serah-terima.create'))
            ->post(route('admin.serah-terima.store'), [
                'id_klaim' => $klaimDisetujui->id_klaim,
                'nim_pengambil' => $klaimDisetujui->nim_pengklaim,
                'metode_validasi' => SerahTerima::METODE_QR_FORM,
                'waktu_serah_terima' => now()->format('Y-m-d H:i:s'),
            ])
            ->assertSessionHasErrors('id_klaim');

        // Dashboard admin memuat ringkasan barang tersimpan, klaim menunggu, & serah terima terbaru
        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('klaimMenunggu', 1)
                ->where('barangTersimpan', 1)
                ->has('serahTerimaTerbaru', 1)
            );
    }
}
