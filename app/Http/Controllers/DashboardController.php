<?php

namespace App\Http\Controllers;

use App\Models\BarangTemuan;
use App\Models\Klaim;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Tampilkan halaman dashboard admin: ringkasan barang temuan, klaim menunggu,
     * menu pengelolaan, 5 barang temuan terbaru, dan 5 serah terima terbaru.
     */
    public function __invoke(): Response
    {
        $klaimMenunggu = 0;
        if (Schema::hasTable('klaim')) {
            $klaimMenunggu = DB::table('klaim')
                ->where('status_klaim', Klaim::STATUS_DIAJUKAN)
                ->count();
        }

        $barangTersimpan = 0;
        $totalBarangTemuan = 0;
        $barangTemuanTerbaru = [];
        $barangShowRoute = Route::has('admin.barang-temuan.show')
            ? 'admin.barang-temuan.show'
            : null;

        if (Schema::hasTable('barang_temuan')) {
            $totalBarangTemuan = BarangTemuan::query()->count();
            $barangTersimpan = BarangTemuan::query()
                ->where('status_barang', BarangTemuan::STATUS_TERSIMPAN)
                ->count();

            $barangTemuanTerbaru = BarangTemuan::query()
                ->with('penemu:id_penemu,nama_penemu,status_penemu')
                ->orderByDesc('waktu_ditemukan')
                ->orderByDesc('id_barang')
                ->limit(5)
                ->get()
                ->toBase()
                ->map(function ($item) use ($barangShowRoute): array {
                    /** @var BarangTemuan $item */
                    return [
                        'id_barang' => $item->id_barang,
                        'foto_barang' => $item->foto_barang,
                        'foto_url' => $item->foto_url,
                        'deskripsi_singkat' => $item->deskripsi_singkat,
                        'lokasi_ditemukan' => $item->lokasi_ditemukan,
                        'waktu_ditemukan' => $item->waktu_ditemukan?->toIso8601String(),
                        'status_barang' => $item->status_barang,
                        'nama_penemu' => $item->penemu?->nama_penemu,
                        'status_penemu' => $item->penemu?->status_penemu,
                        'show_url' => $barangShowRoute
                            ? route($barangShowRoute, $item->id_barang)
                            : null,
                    ];
                });
        }

        $serahTerimaShowRoute = Route::has('admin.serah-terima.show')
            ? 'admin.serah-terima.show'
            : (Route::has('serah-terima.show') ? 'serah-terima.show' : null);

        $serahTerimaTerbaru = [];
        if (
            Schema::hasTable('serah_terima') &&
            Schema::hasTable('klaim') &&
            Schema::hasTable('barang_temuan') &&
            Schema::hasTable('mahasiswa')
        ) {
            $serahTerimaTerbaru = DB::table('serah_terima')
                ->join('klaim', 'serah_terima.id_klaim', '=', 'klaim.id_klaim')
                ->join('barang_temuan', 'klaim.id_barang', '=', 'barang_temuan.id_barang')
                ->join('mahasiswa', 'serah_terima.nim_pengambil', '=', 'mahasiswa.nim')
                ->select(
                    'serah_terima.id_serah_terima',
                    'serah_terima.nim_pengambil',
                    'serah_terima.metode_validasi',
                    'serah_terima.waktu_serah_terima',
                    'klaim.kode_klaim',
                    'barang_temuan.deskripsi_singkat',
                    'mahasiswa.nama as nama_pengambil',
                )
                ->orderByDesc('serah_terima.waktu_serah_terima')
                ->limit(5)
                ->get()
                ->map(function ($item) use ($serahTerimaShowRoute) {
                    $item->show_url = $serahTerimaShowRoute
                        ? route($serahTerimaShowRoute, $item->id_serah_terima)
                        : null;

                    return $item;
                });
        }

        $serahTerimaRoute = Route::has('admin.serah-terima.index')
            ? route('admin.serah-terima.index')
            : (Route::has('serah-terima.index') ? route('serah-terima.index') : null);

        $serahTerimaCreateRoute = Route::has('admin.serah-terima.create')
            ? route('admin.serah-terima.create')
            : (Route::has('serah-terima.create') ? route('serah-terima.create') : null);

        $barangTemuanRoute = Route::has('admin.barang-temuan.index')
            ? route('admin.barang-temuan.index')
            : (Route::has('barang-temuan.index') ? route('barang-temuan.index') : null);

        $barangTemuanCreateRoute = Route::has('admin.barang-temuan.create')
            ? route('admin.barang-temuan.create')
            : null;

        $laporanKehilanganRoute = Route::has('admin.laporan-kehilangan.index')
            ? route('admin.laporan-kehilangan.index')
            : (Route::has('laporan-kehilangan.index') ? route('laporan-kehilangan.index') : null);

        return Inertia::render('Dashboard', [
            'klaimMenunggu' => $klaimMenunggu,
            'barangTersimpan' => $barangTersimpan,
            'totalBarangTemuan' => $totalBarangTemuan,
            'barangTemuanTerbaru' => $barangTemuanTerbaru,
            'serahTerimaTerbaru' => $serahTerimaTerbaru,
            'statusBarangList' => BarangTemuan::STATUS,
            'links' => [
                'akunAdmin' => Route::has('akun-admin.index') ? route('akun-admin.index') : null,
                'serahTerima' => $serahTerimaRoute,
                'serahTerimaCreate' => $serahTerimaCreateRoute,
                'klaim' => Route::has('admin.klaim.index') ? route('admin.klaim.index') : null,
                'barangTemuan' => $barangTemuanRoute,
                'barangTemuanCreate' => $barangTemuanCreateRoute,
                'laporanKehilangan' => $laporanKehilanganRoute,
                'profil' => Route::has('profile.edit') ? route('profile.edit') : null,
            ],
        ]);
    }
}
