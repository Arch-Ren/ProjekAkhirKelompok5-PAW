<?php

namespace Tests\Feature;

use App\Http\Middleware\ConvertUploadedImagesToWebp;
use App\Models\AkunAdmin;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Mahasiswa;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\File\UploadedFile as SymfonyUploadedFile;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class WebpImageUploadTest extends TestCase
{
    use RefreshDatabase;

    private function buatFileWebpValid(string $name = 'contoh.webp'): UploadedFile
    {
        $webpBytes = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');

        return UploadedFile::fake()->createWithContent($name, $webpBytes);
    }

    public function test_file_non_gambar_dilewati_middleware_dan_ditolak_validasi(): void
    {
        Storage::fake('public');

        $mhs = Mahasiswa::create([
            'nim' => '235150200111099',
            'nama' => 'Uji Non Gambar',
            'email' => 'nongambar@student.ub.ac.id',
            'prodi' => 'Teknik Informatika',
        ]);
        $barang = BarangTemuan::factory()->create();

        $tmpPath = tempnam(sys_get_temp_dir(), 'fake_img_');
        file_put_contents($tmpPath, 'bukan file gambar asli');

        try {
            $filePalsu = new UploadedFile($tmpPath, 'palsu.jpg', 'image/jpeg', UPLOAD_ERR_OK, true);

            $this->from(route('klaim.create', $barang))
                ->post(route('klaim.store', $barang), [
                    'nim_pengklaim' => $mhs->nim,
                    'deskripsi_ciri' => 'Deskripsi ciri khusus uji penolakan file palsu.',
                    'foto_bukti' => $filePalsu,
                ])
                ->assertSessionHasErrors('foto_bukti')
                ->assertRedirect(route('klaim.create', $barang));

            $this->assertDatabaseCount('klaim', 0);
        } finally {
            @unlink($tmpPath);
        }
    }

    public function test_upload_webp_langsung_disimpan_dengan_ekstensi_webp_di_semua_modul(): void
    {
        Storage::fake('public');

        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.barang-temuan.store'), [
                'foto_barang' => $this->buatFileWebpValid('barang.webp'),
                'deskripsi_singkat' => 'Earphone wireless putih',
                'ciri_khusus' => 'Ada stiker kecil di case',
                'lokasi_ditemukan' => 'Gedung F',
                'waktu_ditemukan' => now()->subHour()->format('Y-m-d\TH:i'),
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => 'Cleaning Service',
            ])
            ->assertRedirect(route('admin.barang-temuan.index'));

        $barang = BarangTemuan::query()->firstOrFail();
        $this->assertStringEndsWith('.webp', $barang->foto_barang);
        Storage::disk('public')->assertExists($barang->foto_barang);
    }

    public function test_upload_jpg_dan_png_otomatis_dikonversi_ke_webp_dan_diresize_proporsional(): void
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            $this->markTestSkipped('Aktifkan extension=gd di php.ini untuk menguji konversi WebP server-side.');
        }

        Storage::fake('public');

        $admin = AkunAdmin::factory()->create();
        $mhs = Mahasiswa::create([
            'nim' => '235150200111088',
            'nama' => 'Uji Konversi GD',
            'email' => 'gd@student.ub.ac.id',
            'prodi' => 'Sistem Informasi',
        ]);

        // 1. Upload PNG besar 2200x1100 pada Barang Temuan -> auto-convert WebP & resize ke 1600x800
        $bigPng = UploadedFile::fake()->image('oversized.png', 2200, 1100);

        $this->actingAs($admin)
            ->post(route('admin.barang-temuan.store'), [
                'foto_barang' => $bigPng,
                'deskripsi_singkat' => 'Laptop sleeve abu-abu',
                'ciri_khusus' => 'Resleting kiri sedikit macet',
                'lokasi_ditemukan' => 'Gedung G',
                'waktu_ditemukan' => now()->subMinutes(10)->format('Y-m-d\TH:i'),
                'nama_penemu' => 'Pak Slamet',
                'status_penemu' => 'Cleaning Service',
            ])
            ->assertRedirect(route('admin.barang-temuan.index'));

        $barang = BarangTemuan::query()->firstOrFail();
        $this->assertStringEndsWith('.webp', $barang->foto_barang);
        Storage::disk('public')->assertExists($barang->foto_barang);

        $barangInfo = getimagesize(Storage::disk('public')->path($barang->foto_barang));
        $this->assertSame(IMAGETYPE_WEBP, $barangInfo[2]);
        $this->assertSame(1600, $barangInfo[0]);
        $this->assertSame(800, $barangInfo[1]);

        // 2. Upload JPG pada pengajuan Klaim -> auto-convert WebP
        $jpgBukti = UploadedFile::fake()->image('bukti.jpg', 640, 480);

        $this->post(route('klaim.store', $barang), [
            'nim_pengklaim' => $mhs->nim,
            'deskripsi_ciri' => 'Resleting kiri sedikit macet dan ada kantong jaring di dalam.',
            'foto_bukti' => $jpgBukti,
        ])->assertRedirect();

        $klaim = Klaim::query()->firstOrFail();
        $this->assertStringEndsWith('.webp', $klaim->foto_bukti);
        Storage::disk('public')->assertExists($klaim->foto_bukti);

        $klaimInfo = getimagesize(Storage::disk('public')->path($klaim->foto_bukti));
        $this->assertSame(IMAGETYPE_WEBP, $klaimInfo[2]);
    }

    public function test_middleware_global_mengonversi_nested_file_array_dan_membersihkan_tmp(): void
    {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            $this->markTestSkipped('Aktifkan extension=gd di php.ini untuk menguji konversi WebP server-side.');
        }

        $middleware = app(ConvertUploadedImagesToWebp::class);

        $jpg1 = UploadedFile::fake()->image('foto1.jpg', 320, 240);
        $png2 = UploadedFile::fake()->image('foto2.png', 400, 300);

        $request = Request::create('/uji-nested', 'POST', [], [], [
            'galeri' => [
                new SymfonyUploadedFile($jpg1->getRealPath(), 'foto1.jpg', 'image/jpeg', UPLOAD_ERR_OK, true),
                new SymfonyUploadedFile($png2->getRealPath(), 'foto2.png', 'image/png', UPLOAD_ERR_OK, true),
            ],
        ]);

        $captured = [];
        $response = $middleware->handle($request, function (Request $req) use (&$captured): Response {
            $captured = $req->file('galeri');

            return new Response('OK');
        });

        $this->assertCount(2, $captured);
        $this->assertSame('foto1.webp', $captured[0]->getClientOriginalName());
        $this->assertSame('foto2.webp', $captured[1]->getClientOriginalName());

        $tempPaths = [$captured[0]->getRealPath(), $captured[1]->getRealPath()];
        $middleware->terminate($request, $response);

        foreach ($tempPaths as $tmpPath) {
            $this->assertFileDoesNotExist($tmpPath);
        }
    }
}
