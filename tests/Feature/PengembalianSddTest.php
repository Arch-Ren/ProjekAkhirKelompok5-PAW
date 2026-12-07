<?php

namespace Tests\Feature;

use App\Mail\StatusKlaimMail;
use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Mahasiswa;
use App\Models\Penemu;
use App\Models\SerahTerima;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PengembalianSddTest extends TestCase
{
    use RefreshDatabase;

    private function buatFileWebpValid(string $name = 'barang.webp'): UploadedFile
    {
        $webpBytes = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');

        return UploadedFile::fake()->createWithContent($name, $webpBytes);
    }

    public function test_simpan_barang_temuan_mengirim_flash_bukti_penyerahan_untuk_modal(): void
    {
        Storage::fake('public');
        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.barang-temuan.store'), [
                'foto_barang' => $this->buatFileWebpValid('kunci.webp'),
                'deskripsi_singkat' => 'Kunci motor Honda gantungan biru',
                'kategori' => 'Kunci',
                'lokasi_ditemukan' => 'Gedung F',
                'waktu_ditemukan' => now()->subHour()->format('Y-m-d\TH:i'),
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => Penemu::STATUS_CLEANING_SERVICE,
            ])
            ->assertRedirect(route('admin.barang-temuan.index'))
            ->assertSessionHas('success')
            ->assertSessionHas('bukti_penyerahan', function (array $bukti): bool {
                return $bukti['deskripsi_singkat'] === 'Kunci motor Honda gantungan biru'
                    && $bukti['kategori'] === 'Kunci'
                    && $bukti['nama_penemu'] === 'Pak Slamet'
                    && $bukti['status_penemu'] === Penemu::STATUS_CLEANING_SERVICE
                    && $bukti['status_barang'] === BarangTemuan::STATUS_TERSIMPAN;
            });
    }

    public function test_verifikasi_klaim_dari_modal_index_redirect_kembali_ke_index(): void
    {
        Mail::fake();

        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '235150600111099',
            'nama' => 'Rani Kusuma',
            'email' => 'rani@student.ub.ac.id',
            'prodi' => 'Teknologi Informasi',
        ]);
        $barang = BarangTemuan::factory()->create();
        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-SDD001',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ada stiker kucing di bagian belakang charger.',
            'foto_bukti' => 'klaim/sdd.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.klaim.setujui', $klaim), ['from_index' => true])
            ->assertRedirect(route('admin.klaim.index'))
            ->assertSessionHas('success');

        $this->assertSame(Klaim::STATUS_DISETUJUI, $klaim->fresh()->status_klaim);
        Mail::assertSent(StatusKlaimMail::class, fn (StatusKlaimMail $mail) => $mail->hasTo($mhs->email));
    }

    public function test_halaman_pengembalian_validasi_lf_br_01_dan_catat_serah_terima(): void
    {
        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '235150600111088',
            'nama' => 'Budi Santoso',
            'email' => 'budi.sdd@student.ub.ac.id',
            'prodi' => 'Teknik Informatika',
        ]);
        $barang = BarangTemuan::factory()->create([
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);
        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-SDD002',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ciri khusus lengkap untuk validasi pengembalian.',
            'foto_bukti' => 'klaim/sdd2.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DISETUJUI,
        ]);

        // Tamu tidak boleh akses
        $this->get(route('admin.pengembalian.index'))->assertRedirect('/login');

        // Admin akses halaman Pengembalian
        $this->actingAs($admin)
            ->get(route('admin.pengembalian.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Pengembalian/Index')
                ->has('klaimDisetujui', 1)
                ->where('metodeOptions', SerahTerima::METODE_OPTIONS)
            );

        // Validasi gagal bila nama/NIM salah
        $this->actingAs($admin)
            ->postJson(route('admin.pengembalian.validasi'), [
                'id_klaim' => (string) $klaim->id_klaim,
                'nama_pengambil' => 'Nama Salah',
                'nim_pengambil' => $mhs->nim,
            ])
            ->assertOk()
            ->assertJson(['cocok' => false]);

        // Validasi sukses bila cocok (menerima ID maupun kode_klaim)
        $this->actingAs($admin)
            ->postJson(route('admin.pengembalian.validasi'), [
                'id_klaim' => 'KLM-SDD002',
                'nama_pengambil' => 'Budi Santoso',
                'nim_pengambil' => $mhs->nim,
            ])
            ->assertOk()
            ->assertJson([
                'cocok' => true,
                'badge' => 'COCOK — Klaim Disetujui & Identitas Sesuai',
            ]);

        // Catat serah terima & cek flash bukti_serah_terima + perubahan status DB
        $this->actingAs($admin)
            ->post(route('admin.pengembalian.store'), [
                'id_klaim' => (string) $klaim->id_klaim,
                'nama_pengambil' => 'Budi Santoso',
                'nim_pengambil' => $mhs->nim,
                'metode_validasi' => SerahTerima::METODE_QR_FORM,
            ])
            ->assertRedirect(route('admin.pengembalian.index'))
            ->assertSessionHas('success')
            ->assertSessionHas('bukti_serah_terima', function (array $bukti) use ($klaim, $mhs): bool {
                return $bukti['id_klaim'] === $klaim->id_klaim
                    && $bukti['nama_pengambil'] === 'Budi Santoso'
                    && $bukti['nim_pengambil'] === $mhs->nim
                    && $bukti['metode_validasi'] === SerahTerima::METODE_QR_FORM
                    && $bukti['status_klaim'] === Klaim::STATUS_DIKEMBALIKAN
                    && $bukti['status_barang'] === BarangTemuan::STATUS_DIKEMBALIKAN;
            });

        $this->assertSame(Klaim::STATUS_DIKEMBALIKAN, $klaim->fresh()->status_klaim);
        $this->assertSame(BarangTemuan::STATUS_DIKEMBALIKAN, $barang->fresh()->status_barang);
        $this->assertDatabaseHas('serah_terima', [
            'id_klaim' => $klaim->id_klaim,
            'nim_pengambil' => $mhs->nim,
            'metode_validasi' => SerahTerima::METODE_QR_FORM,
        ]);
    }
}
