<?php

namespace Tests\Feature;

use App\Mail\StatusKlaimMail;
use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Mahasiswa;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class KlaimTest extends TestCase
{
    use RefreshDatabase;

    private function buatMahasiswa(string $nim, string $nama, string $email): Mahasiswa
    {
        return Mahasiswa::create([
            'nim' => $nim,
            'nama' => $nama,
            'email' => $email,
            'prodi' => 'Teknik Informatika',
        ]);
    }

    private function buatFileWebpValid(string $name = 'bukti.webp'): UploadedFile
    {
        // Binary WebP 1x1 lossless valid (tidak memerlukan ekstensi GD untuk dibuat)
        $webpBytes = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');

        return UploadedFile::fake()->createWithContent($name, $webpBytes);
    }

    public function test_halaman_ajukan_klaim_hanya_bisa_diakses_untuk_barang_tersimpan_tanpa_data_privat(): void
    {
        $barangTersimpan = BarangTemuan::factory()->create([
            'deskripsi_singkat' => 'Tumbler hitam 500ml',
            'ciri_khusus' => 'RAHASIA-STIKER-BIRU',
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        $this->get(route('klaim.create', $barangTersimpan))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Klaim/Ajukan')
                ->where('barang.id_barang', $barangTersimpan->id_barang)
                ->where('barang.deskripsi_singkat', 'Tumbler hitam 500ml')
                ->missing('barang.ciri_khusus')
                ->missing('barang.penemu')
            );

        $barangDikembalikan = BarangTemuan::factory()->dikembalikan()->create();
        $this->get(route('klaim.create', $barangDikembalikan))
            ->assertRedirect('/')
            ->assertSessionHas('error');

        $barangArsip = BarangTemuan::factory()->tidakDiklaim()->create();
        $this->get(route('klaim.create', $barangArsip))
            ->assertRedirect('/')
            ->assertSessionHas('error');
    }

    public function test_mahasiswa_terdaftar_bisa_mengajukan_klaim_dan_mendapat_kode_klaim(): void
    {
        Storage::fake('public');

        $mhs = $this->buatMahasiswa('235150200111001', 'Budi Santoso', 'budi@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create([
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        $response = $this->post(route('klaim.store', $barang), [
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ada stiker biru FILKOM di bagian bawah tumbler dan goresan kecil.',
            'foto_bukti' => $this->buatFileWebpValid('bukti-budi.webp'),
        ]);

        $klaim = Klaim::query()->firstOrFail();

        $this->assertSame($barang->id_barang, $klaim->id_barang);
        $this->assertSame($mhs->nim, $klaim->nim_pengklaim);
        $this->assertSame(Klaim::STATUS_DIAJUKAN, $klaim->status_klaim);
        $this->assertMatchesRegularExpression('/^KLM-[A-Z0-9]{6}$/', $klaim->kode_klaim);
        $this->assertStringEndsWith('.webp', $klaim->foto_bukti);
        Storage::disk('public')->assertExists($klaim->foto_bukti);

        $response
            ->assertRedirect(route('klaim.cek', ['kode' => $klaim->kode_klaim]))
            ->assertSessionHas('klaim_baru', $klaim->kode_klaim)
            ->assertSessionHas('success');
    }

    public function test_pengajuan_klaim_dengan_nim_tidak_terdaftar_ditolak(): void
    {
        Storage::fake('public');

        $barang = BarangTemuan::factory()->create();

        $this->from(route('klaim.create', $barang))
            ->post(route('klaim.store', $barang), [
                'nim_pengklaim' => '999999999999999',
                'deskripsi_ciri' => 'Deskripsi ciri khusus yang cukup panjang untuk validasi.',
                'foto_bukti' => $this->buatFileWebpValid(),
            ])
            ->assertSessionHasErrors('nim_pengklaim')
            ->assertRedirect(route('klaim.create', $barang));

        $this->assertDatabaseCount('klaim', 0);
    }

    public function test_mahasiswa_bisa_mengecek_dan_membatalkan_klaim_diajukan(): void
    {
        Storage::fake('public');

        $mhs = $this->buatMahasiswa('235150200111002', 'Siti Rahmawati', 'siti@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create([
            'ciri_khusus' => 'CIRI-PRIVAT-TIDAK-BOLEH-BOCOR',
        ]);

        Storage::disk('public')->put('klaim/bukti-siti.webp', 'dummy-webp');

        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-TEST01',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ciri khusus milik Siti untuk pengecekan.',
            'foto_bukti' => 'klaim/bukti-siti.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        // Cek status publik tidak membocorkan ciri_khusus atau penemu
        $this->get(route('klaim.cek', ['kode' => $klaim->kode_klaim]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Klaim/Cek')
                ->where('klaim.kode_klaim', 'KLM-TEST01')
                ->missing('klaim.barang_temuan.ciri_khusus')
                ->missing('klaim.barang_temuan.penemu')
            );

        // Batalkan klaim Diajukan -> baris & file foto bukti ikut terhapus
        $this->patch(route('klaim.batal', $klaim->kode_klaim))
            ->assertRedirect(route('klaim.cek'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('klaim', ['id_klaim' => $klaim->id_klaim]);
        Storage::disk('public')->assertMissing('klaim/bukti-siti.webp');
    }

    public function test_klaim_disetujui_tidak_bisa_dibatalkan_oleh_publik(): void
    {
        $mhs = $this->buatMahasiswa('235150200111003', 'Andi Pratama', 'andi@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create();

        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-LOCK01',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Dompet coklat dengan gantungan UB.',
            'foto_bukti' => 'klaim/bukti-andi.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DISETUJUI,
        ]);

        $this->patch(route('klaim.batal', $klaim->kode_klaim))
            ->assertRedirect(route('klaim.cek', ['kode' => $klaim->kode_klaim]))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('klaim', ['id_klaim' => $klaim->id_klaim]);
    }

    public function test_tamu_tidak_bisa_mengakses_verifikasi_klaim_admin(): void
    {
        $this->get(route('admin.klaim.index'))->assertRedirect('/login');
    }

    public function test_admin_setujui_klaim_otomatis_menolak_klaim_lain_dan_mengirim_email(): void
    {
        Mail::fake();

        $admin = AkunAdmin::factory()->create();
        $mhs1 = $this->buatMahasiswa('235150200111011', 'Pengklaim Satu', 'satu@student.ub.ac.id');
        $mhs2 = $this->buatMahasiswa('235150200111012', 'Pengklaim Dua', 'dua@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create();

        $klaim1 = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-WIN001',
            'nim_pengklaim' => $mhs1->nim,
            'deskripsi_ciri' => 'Ciri tepat sesuai barang temuan.',
            'foto_bukti' => 'klaim/win.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        $klaim2 = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-LOS002',
            'nim_pengklaim' => $mhs2->nim,
            'deskripsi_ciri' => 'Ciri berbeda dari barang temuan.',
            'foto_bukti' => 'klaim/los.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.klaim.setujui', $klaim1))
            ->assertRedirect(route('admin.klaim.show', $klaim1))
            ->assertSessionHas('success');

        $this->assertSame(Klaim::STATUS_DISETUJUI, $klaim1->fresh()->status_klaim);
        $this->assertSame(Klaim::STATUS_DITOLAK, $klaim2->fresh()->status_klaim);
        $this->assertNotEmpty($klaim2->fresh()->alasan_penolakan);

        Mail::assertSent(StatusKlaimMail::class, fn (StatusKlaimMail $mail) => $mail->hasTo($mhs1->email));
        Mail::assertSent(StatusKlaimMail::class, fn (StatusKlaimMail $mail) => $mail->hasTo($mhs2->email));
    }

    public function test_satu_barang_tidak_boleh_memiliki_dua_klaim_disetujui(): void
    {
        Mail::fake();

        $admin = AkunAdmin::factory()->create();
        $mhs1 = $this->buatMahasiswa('235150200111021', 'Pemilik Sah', 'sah@student.ub.ac.id');
        $mhs2 = $this->buatMahasiswa('235150200111022', 'Pengklaim Lain', 'lain@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create();

        Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-APR001',
            'nim_pengklaim' => $mhs1->nim,
            'deskripsi_ciri' => 'Sudah disetujui lebih dulu.',
            'foto_bukti' => 'klaim/apr.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DISETUJUI,
        ]);

        $klaimBaru = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-NEW002',
            'nim_pengklaim' => $mhs2->nim,
            'deskripsi_ciri' => 'Pengajuan susulan pada barang yang sama.',
            'foto_bukti' => 'klaim/new.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.klaim.setujui', $klaimBaru))
            ->assertRedirect(route('admin.klaim.show', $klaimBaru))
            ->assertSessionHas('error');

        $this->assertSame(Klaim::STATUS_DIAJUKAN, $klaimBaru->fresh()->status_klaim);
        Mail::assertNothingSent();
    }

    public function test_admin_tolak_klaim_wajib_alasan_dan_mengirim_email(): void
    {
        Mail::fake();

        $admin = AkunAdmin::factory()->create();
        $mhs = $this->buatMahasiswa('235150200111031', 'Dewi Lestari', 'dewi@student.ub.ac.id');
        $barang = BarangTemuan::factory()->create();

        $klaim = Klaim::create([
            'id_barang' => $barang->id_barang,
            'kode_klaim' => 'KLM-REJ001',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Deskripsi tidak sesuai ciri asli barang.',
            'foto_bukti' => 'klaim/rej.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        // Tanpa alasan ditolak validasi
        $this->actingAs($admin)
            ->from(route('admin.klaim.show', $klaim))
            ->patch(route('admin.klaim.tolak', $klaim), ['alasan_penolakan' => ''])
            ->assertSessionHasErrors('alasan_penolakan');

        // Dengan alasan valid -> status Ditolak & email terkirim
        $this->actingAs($admin)
            ->patch(route('admin.klaim.tolak', $klaim), [
                'alasan_penolakan' => 'Ciri stiker pada bagian bawah tidak cocok dengan barang temuan.',
            ])
            ->assertRedirect(route('admin.klaim.show', $klaim))
            ->assertSessionHas('success');

        $klaim->refresh();
        $this->assertSame(Klaim::STATUS_DITOLAK, $klaim->status_klaim);
        $this->assertSame(
            'Ciri stiker pada bagian bawah tidak cocok dengan barang temuan.',
            $klaim->alasan_penolakan,
        );
        Mail::assertSent(StatusKlaimMail::class, fn (StatusKlaimMail $mail) => $mail->hasTo($mhs->email));
    }
}
