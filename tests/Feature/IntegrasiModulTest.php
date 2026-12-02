<?php

namespace Tests\Feature;

use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\LaporanKehilangan;
use App\Models\Mahasiswa;
use App\Models\SerahTerima;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class IntegrasiModulTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_dan_akun_admin_memakai_validasi_dan_service_yang_sama_serta_proteksi_hapus(): void
    {
        $adminUtama = AkunAdmin::factory()->create(['username' => 'satpam_utama']);

        // Admin terakhir tidak boleh menghapus dirinya sendiri
        $this->actingAs($adminUtama)
            ->delete(route('akun-admin.destroy', $adminUtama))
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHasErrors('delete');
        $this->assertDatabaseHas('akun_admin', ['id_admin' => $adminUtama->id_admin]);

        // Tambah admin via /akun-admin memakai AkunAdminService
        $this->actingAs($adminUtama)
            ->post(route('akun-admin.store'), [
                'nama_admin' => 'Satpam Kedua',
                'username' => 'satpam_kedua',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ])
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');

        $adminKedua = AkunAdmin::where('username', 'satpam_kedua')->firstOrFail();
        $this->assertTrue(Hash::check('password123', $adminKedua->kata_sandi_terenkripsi));

        // Username duplikat ditolak juga pada /register (aturan bersama)
        $this->actingAs($adminUtama)
            ->from(route('register'))
            ->post(route('register'), [
                'nama_admin' => 'Duplikat',
                'username' => 'satpam_kedua',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ])
            ->assertSessionHasErrors('username');

        // Hapus admin lain berhasil
        $this->actingAs($adminUtama)
            ->delete(route('akun-admin.destroy', $adminKedua))
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');
        $this->assertDatabaseMissing('akun_admin', ['id_admin' => $adminKedua->id_admin]);
    }

    public function test_serah_terima_menormalisasi_metode_dan_mengeluarkan_barang_dari_katalog_publik(): void
    {
        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '235150200111055',
            'nama' => 'Raka Pratama',
            'email' => 'raka@student.ub.ac.id',
            'prodi' => 'Teknologi Informasi',
        ]);
        $barang = BarangTemuan::factory()->create([
            'deskripsi_singkat' => 'Kalkulator Casio FX-991EX',
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-ST0001',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ada label nama di tutup belakang.',
            'foto_bukti' => 'klaim/st.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DISETUJUI,
        ]);

        $this->assertNotNull(
            DB::table('v_katalog_publik')->where('id_barang', $barang->id_barang)->first(),
        );

        // Kirim slug lama 'qr_form' -> harus otomatis dinormalisasi ke 'Scan QR'
        $this->actingAs($admin)
            ->post(route('admin.serah-terima.store'), [
                'id_klaim' => $klaim->id_klaim,
                'nim_pengambil' => $mhs->nim,
                'metode_validasi' => 'qr_form',
                'waktu_serah_terima' => now()->format('Y-m-d H:i:s'),
            ])
            ->assertRedirect();

        $serah = SerahTerima::with('mahasiswa')->where('id_klaim', $klaim->id_klaim)->firstOrFail();
        $this->assertSame(SerahTerima::METODE_QR_FORM, $serah->metode_validasi);
        $this->assertSame($mhs->nama, $serah->mahasiswa?->nama);
        $this->assertSame(Klaim::STATUS_DIKEMBALIKAN, $klaim->fresh()->status_klaim);
        $this->assertSame(BarangTemuan::STATUS_DIKEMBALIKAN, $barang->fresh()->status_barang);
        $this->assertNull(
            DB::table('v_katalog_publik')->where('id_barang', $barang->id_barang)->first(),
        );
    }

    public function test_detail_laporan_kehilangan_menampilkan_barang_temuan_tersimpan_yang_mirip(): void
    {
        $admin = AkunAdmin::factory()->create();

        $barangCocok = BarangTemuan::factory()->create([
            'deskripsi_singkat' => 'Tumbler hitam stainless 500ml',
            'ciri_khusus' => 'Ada stiker biru FILKOM',
            'lokasi_ditemukan' => 'Gedung F',
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        // Barang arsip tidak boleh muncul meski deskripsinya mirip
        BarangTemuan::factory()->tidakDiklaim()->create([
            'deskripsi_singkat' => 'Tumbler hitam stainless lama',
            'lokasi_ditemukan' => 'Gedung F',
        ]);

        $laporan = LaporanKehilangan::create([
            'nama_pelapor' => 'Nadia',
            'kontak_pelapor' => '081234567890',
            'deskripsi_barang_hilang' => 'Tumbler hitam stainless ada stiker biru FILKOM',
            'perkiraan_lokasi' => 'Gedung F Lantai 1',
            'perkiraan_waktu' => now()->subHours(5),
            'tanggal_lapor' => now()->toDateString(),
        ]);

        $this->actingAs($admin)
            ->get(route('admin.laporan-kehilangan.show', $laporan))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/LaporanKehilangan/Show')
                ->has('barangMirip', 1)
                ->where('barangMirip.0.id_barang', $barangCocok->id_barang)
                ->where('barangMirip.0.cocok_lokasi', true)
            );
    }
}
