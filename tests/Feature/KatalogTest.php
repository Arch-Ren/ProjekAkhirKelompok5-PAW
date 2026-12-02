<?php

namespace Tests\Feature;

use App\Models\BarangTemuan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class KatalogTest extends TestCase
{
    use RefreshDatabase;

    private function barang(array $data): BarangTemuan
    {
        return BarangTemuan::factory()->create($data);
    }

    private function idDitampilkan(string $url): array
    {
        $ids = [];

        $this->get($url)
            ->assertOk()
            ->assertInertia(function (Assert $page) use (&$ids) {
                $page->component('Welcome');
                $ids = collect($page->toArray()['props']['barangTemuan']['data'])
                    ->pluck('id_barang')
                    ->sort()
                    ->values()
                    ->all();
            });

        return $ids;
    }

    public function test_katalog_hanya_menampilkan_barang_tersimpan(): void
    {
        $tersimpan = $this->barang(['deskripsi_singkat' => 'Payung biru']);
        $this->barang(['deskripsi_singkat' => 'Payung merah', 'status_barang' => BarangTemuan::STATUS_DIKEMBALIKAN]);

        $this->assertSame([$tersimpan->id_barang], $this->idDitampilkan('/katalog'));
    }

    public function test_pencarian_kata_kunci_mencocokkan_deskripsi_atau_lokasi(): void
    {
        $dompet = $this->barang(['deskripsi_singkat' => 'Dompet hitam', 'lokasi_ditemukan' => 'Gedung F']);
        $kantin = $this->barang(['deskripsi_singkat' => 'Botol minum', 'lokasi_ditemukan' => 'Kantin']);
        $this->barang(['deskripsi_singkat' => 'Charger laptop', 'lokasi_ditemukan' => 'Gedung G']);

        $this->assertSame([$dompet->id_barang], $this->idDitampilkan('/katalog?q=dompet'));
        $this->assertSame([$kantin->id_barang], $this->idDitampilkan('/katalog?q=kantin'));
    }

    public function test_filter_lokasi_dari_daftar_config(): void
    {
        $gedungF = $this->barang(['lokasi_ditemukan' => 'Gedung F']);
        $this->barang(['lokasi_ditemukan' => 'Kantin']);

        $this->get('/katalog?lokasi=Gedung+F')
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.lokasi', 'Gedung F')
                ->where('lokasiOptions', config('lostfound.lokasi')));

        $this->assertSame([$gedungF->id_barang], $this->idDitampilkan('/katalog?lokasi=Gedung+F'));
    }

    public function test_lokasi_di_luar_daftar_diabaikan(): void
    {
        $this->barang(['lokasi_ditemukan' => 'Gedung F']);
        $this->barang(['lokasi_ditemukan' => 'Kantin']);

        $this->get('/katalog?lokasi=Mars')
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.lokasi', '')
                ->has('barangTemuan.data', 2));
    }

    public function test_filter_tanggal_ditemukan(): void
    {
        $kemarin = $this->barang(['waktu_ditemukan' => now()->subDay()->setTime(10, 0)]);
        $this->barang(['waktu_ditemukan' => now()->subDays(5)->setTime(10, 0)]);

        $tanggal = now()->subDay()->toDateString();

        $this->get("/katalog?tanggal={$tanggal}")
            ->assertInertia(fn (Assert $page) => $page->where('filters.tanggal', $tanggal));

        $this->assertSame([$kemarin->id_barang], $this->idDitampilkan("/katalog?tanggal={$tanggal}"));
    }

    public function test_tanggal_tidak_valid_diabaikan(): void
    {
        $this->barang([]);
        $this->barang([]);

        foreach (['2026-02-30', 'kemarin', '01-12-2026'] as $tanggal) {
            $this->get("/katalog?tanggal={$tanggal}")
                ->assertInertia(fn (Assert $page) => $page
                    ->where('filters.tanggal', '')
                    ->has('barangTemuan.data', 2));
        }
    }

    public function test_beranda_dan_katalog_memakai_halaman_yang_sama(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->component('Welcome'));
    }
}
