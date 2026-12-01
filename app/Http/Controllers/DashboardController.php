<?php

namespace App\Http\Controllers;

use App\Models\Klaim;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Tampilkan halaman dashboard admin (bagian AMH).
     */
    public function __invoke(): Response
    {
        $klaimMenunggu = 0;
        if (Schema::hasTable('klaim')) {
            $klaimMenunggu = DB::table('klaim')
                ->where('status_klaim', Klaim::STATUS_DIAJUKAN)
                ->count();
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

        $laporanKehilanganRoute = Route::has('admin.laporan-kehilangan.index')
            ? route('admin.laporan-kehilangan.index')
            : (Route::has('laporan-kehilangan.index') ? route('laporan-kehilangan.index') : null);

        return Inertia::render('Dashboard', [
            'klaimMenunggu'      => $klaimMenunggu,
            'serahTerimaTerbaru' => $serahTerimaTerbaru,
            'links'              => [
                'akunAdmin'         => Route::has('akun-admin.index') ? route('akun-admin.index') : null,
                'serahTerima'       => $serahTerimaRoute,
                'serahTerimaCreate' => $serahTerimaCreateRoute,
                'klaim'             => Route::has('admin.klaim.index') ? route('admin.klaim.index') : null,
                'barangTemuan'      => $barangTemuanRoute,
                'laporanKehilangan' => $laporanKehilanganRoute,
                'profil'            => Route::has('profile.edit') ? route('profile.edit') : null,
            ],
        ]);
    }
}
