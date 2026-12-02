<?php

namespace Tests\Feature;

use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Mahasiswa;
use App\Models\Penemu;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Pengujian CRUD lengkap bagian BNA: Barang Temuan (+ Penemu & Katalog Publik).
 */
class BarangTemuanCrudTest extends TestCase
{
    use RefreshDatabase;

    private function buatFileWebpValid(string $name = 'barang.webp'): UploadedFile
    {
        $webpBytes = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');

        return UploadedFile::fake()->createWithContent($name, $webpBytes);
    }

    public function test_bna_tamu_tidak_bisa_mengakses_crud_admin_barang_temuan(): void
    {
        $this->get(route('admin.barang-temuan.index'))->assertRedirect('/login');
        $this->get(route('admin.barang-temuan.create'))->assertRedirect('/login');
    }

    public function test_bna_create_barang_temuan_penemu_cs_dan_mahasiswa_tampil_di_katalog_publik(): void
    {
        Storage::fake('public');

        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '225150200111010',
            'nama' => 'Rizky Maulana',
            'email' => 'rizky@student.ub.ac.id',
            'prodi' => 'Teknik Informatika',
        ]);

        // Create #1: Penemu Cleaning Service
        $this->actingAs($admin)
            ->get(route('admin.barang-temuan.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/BarangTemuan/Create'));

        $this->actingAs($admin)
            ->post(route('admin.barang-temuan.store'), [
                'foto_barang' => $this->buatFileWebpValid('tumbler.webp'),
                'deskripsi_singkat' => 'Tumbler hitam stainless 500ml',
                'ciri_khusus' => 'Stiker biru FILKOM di bawah',
                'lokasi_ditemukan' => 'Gedung F',
                'waktu_ditemukan' => now()->subHours(2)->format('Y-m-d\TH:i'),
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => Penemu::STATUS_CLEANING_SERVICE,
            ])
            ->assertRedirect(route('admin.barang-temuan.index'))
            ->assertSessionHas('success');

        // Create #2: Penemu Mahasiswa (dengan NIM terdaftar di tabel mahasiswa)
        $this->actingAs($admin)
            ->post(route('admin.barang-temuan.store'), [
                'foto_barang' => $this->buatFileWebpValid('payung.webp'),
                'deskripsi_singkat' => 'Payung lipat biru dongker',
                'ciri_khusus' => 'Inisial huruf R di gagang',
                'lokasi_ditemukan' => 'Gedung G',
                'waktu_ditemukan' => now()->subHour()->format('Y-m-d\TH:i'),
                'nama_penemu' => $mhs->nama,
                'status_penemu' => Penemu::STATUS_MAHASISWA,
                'nim' => $mhs->nim,
            ])
            ->assertRedirect(route('admin.barang-temuan.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseCount('barang_temuan', 2);
        $this->assertDatabaseCount('penemu', 2);

        $barangMhs = BarangTemuan::with('penemu.mahasiswa')
            ->where('deskripsi_singkat', 'Payung lipat biru dongker')
            ->firstOrFail();

        $this->assertSame(BarangTemuan::STATUS_TERSIMPAN, $barangMhs->status_barang);
        $this->assertSame($mhs->nim, $barangMhs->penemu?->nim);
        $this->assertSame($mhs->nama, $barangMhs->penemu?->mahasiswa?->nama);
        Storage::disk('public')->assertExists($barangMhs->foto_barang);

        // Katalog publik (/ dan /katalog) menampilkan kedua barang TANPA ciri_khusus & penemu
        $this->get('/katalog?lokasi=Gedung+G')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->has('barangTemuan.data', 1)
                ->where('barangTemuan.data.0.deskripsi_singkat', 'Payung lipat biru dongker')
                ->missing('barangTemuan.data.0.ciri_khusus')
                ->missing('barangTemuan.data.0.id_penemu')
            );
    }

    public function test_bna_read_index_filter_dan_detail_admin_barang_temuan(): void
    {
        $admin = AkunAdmin::factory()->create();

        $barang1 = BarangTemuan::factory()->create([
            'deskripsi_singkat' => 'Charger USB-C 65W putih',
            'ciri_khusus' => 'Selotip kuning dekat colokan',
            'lokasi_ditemukan' => 'Gedung RV',
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        BarangTemuan::factory()->tidakDiklaim()->create([
            'deskripsi_singkat' => 'Topi baseball hitam',
            'lokasi_ditemukan' => 'GKM',
        ]);

        // Read Index + Filter lokasi & status
        $this->actingAs($admin)
            ->get(route('admin.barang-temuan.index', [
                'q' => 'Charger',
                'lokasi' => 'Gedung RV',
                'status' => BarangTemuan::STATUS_TERSIMPAN,
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BarangTemuan/Index')
                ->has('barang.data', 1)
                ->where('barang.data.0.id_barang', $barang1->id_barang)
            );

        // Read Show (Admin melihat ciri_khusus & data penemu privat)
        $this->actingAs($admin)
            ->get(route('admin.barang-temuan.show', $barang1))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BarangTemuan/Show')
                ->where('barang.id_barang', $barang1->id_barang)
                ->where('barang.ciri_khusus', 'Selotip kuning dekat colokan')
                ->has('barang.penemu')
            );
    }

    public function test_bna_update_barang_temuan_ganti_foto_dan_ubah_status_keluar_dari_katalog(): void
    {
        Storage::fake('public');

        $admin = AkunAdmin::factory()->create();
        Storage::disk('public')->put('barang-temuan/lama.webp', 'old-image');

        $barang = BarangTemuan::factory()->create([
            'foto_barang' => 'barang-temuan/lama.webp',
            'deskripsi_singkat' => 'Jaket hoodie abu-abu',
            'lokasi_ditemukan' => 'Gedung F',
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.barang-temuan.edit', $barang))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/BarangTemuan/Edit'));

        $this->actingAs($admin)
            ->put(route('admin.barang-temuan.update', $barang), [
                'foto_barang' => $this->buatFileWebpValid('baru.webp'),
                'deskripsi_singkat' => 'Jaket hoodie abu-abu ukuran L',
                'ciri_khusus' => 'Pin biru di saku kanan',
                'lokasi_ditemukan' => 'GKM',
                'waktu_ditemukan' => now()->subDays(2)->format('Y-m-d\TH:i'),
                'status_barang' => BarangTemuan::STATUS_TIDAK_DIKLAIM,
                'tindak_lanjut' => 'Disimpan di gudang arsip',
                'tanggal_tindak_lanjut' => now()->toDateString(),
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => Penemu::STATUS_CLEANING_SERVICE,
            ])
            ->assertRedirect(route('admin.barang-temuan.show', $barang))
            ->assertSessionHas('success');

        $barang->refresh();
        $this->assertSame('Jaket hoodie abu-abu ukuran L', $barang->deskripsi_singkat);
        $this->assertSame(BarangTemuan::STATUS_TIDAK_DIKLAIM, $barang->status_barang);
        $this->assertSame('Disimpan di gudang arsip', $barang->tindak_lanjut);
        $this->assertNotSame('barang-temuan/lama.webp', $barang->foto_barang);
        Storage::disk('public')->assertMissing('barang-temuan/lama.webp');
        Storage::disk('public')->assertExists($barang->foto_barang);

        // Karena status Tidak Diklaim, tidak lagi tampil di v_katalog_publik
        $this->assertNull(
            DB::table('v_katalog_publik')->where('id_barang', $barang->id_barang)->first(),
        );
    }

    public function test_bna_delete_barang_tanpa_klaim_berhasil_dan_barang_berklaim_ditolak(): void
    {
        Storage::fake('public');

        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '235150200111077',
            'nama' => 'Mahasiswa Uji',
            'email' => 'uji.bna@student.ub.ac.id',
            'prodi' => 'Teknik Informatika',
        ]);

        // Barang tanpa klaim -> berhasil dihapus beserta foto
        Storage::disk('public')->put('barang-temuan/hapus.webp', 'bytes');
        $barangBebas = BarangTemuan::factory()->create([
            'foto_barang' => 'barang-temuan/hapus.webp',
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.barang-temuan.destroy', $barangBebas))
            ->assertRedirect(route('admin.barang-temuan.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('barang_temuan', ['id_barang' => $barangBebas->id_barang]);
        Storage::disk('public')->assertMissing('barang-temuan/hapus.webp');

        // Barang yang sudah punya klaim -> ditolak dihapus
        $barangBerklaim = BarangTemuan::factory()->create();
        Klaim::create([
            'id_barang' => $barangBerklaim->id_barang,
            'kode_klaim' => 'KLM-BNA001',
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Ciri khusus barang berklaim.',
            'foto_bukti' => 'klaim/bna.webp',
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.barang-temuan.destroy', $barangBerklaim))
            ->assertRedirect(route('admin.barang-temuan.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('barang_temuan', ['id_barang' => $barangBerklaim->id_barang]);
    }
}
