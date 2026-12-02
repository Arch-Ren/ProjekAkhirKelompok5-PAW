<?php

use App\Http\Controllers\Admin\BarangTemuanController as AdminBarangTemuanController;
use App\Http\Controllers\Admin\KlaimController as AdminKlaimController;
use App\Http\Controllers\Admin\LaporanKehilanganController as AdminLaporanKehilanganController;
use App\Http\Controllers\Admin\SerahTerimaController as AdminSerahTerimaController;
use App\Http\Controllers\AkunAdminController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KlaimController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

$renderKatalogPublik = function (Request $request) {
    $lokasiOptions = array_values(config('lostfound.lokasi', []));

    $q = trim((string) $request->query('q', ''));
    $lokasiInput = trim((string) $request->query('lokasi', ''));
    $lokasi = in_array($lokasiInput, $lokasiOptions, true) ? $lokasiInput : '';

    try {
        $barangTemuan = DB::table('v_katalog_publik')
            ->when($q !== '', fn ($query) => $query->where(fn ($sub) => $sub
                ->where('deskripsi_singkat', 'like', "%{$q}%")
                ->orWhere('lokasi_ditemukan', 'like', "%{$q}%")))
            ->when($lokasi !== '', fn ($query) => $query->where(fn ($sub) => $sub
                ->where('lokasi_ditemukan', $lokasi)
                ->orWhere('lokasi_ditemukan', 'like', "%{$lokasi}%")))
            ->orderByDesc('waktu_ditemukan')
            ->orderByDesc('id_barang')
            ->paginate(10)
            ->withQueryString();
    } catch (\Throwable) {
        $barangTemuan = [
            'data' => [],
            'links' => [],
            'total' => 0,
            'from' => 0,
            'to' => 0,
            'current_page' => 1,
            'per_page' => 10,
            'last_page' => 1,
        ];
    }

    return Inertia::render('Welcome', [
        'barangTemuan' => $barangTemuan,
        'lokasiOptions' => $lokasiOptions,
        'filters' => [
            'q' => $q,
            'lokasi' => $lokasi,
        ],
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
};

Route::get('/', $renderKatalogPublik)->name('home');
Route::get('/katalog', $renderKatalogPublik)->name('katalog.index');

Route::get('/klaim/ajukan/{barangTemuan}', [KlaimController::class, 'create'])->name('klaim.create');
Route::post('/klaim/ajukan/{barangTemuan}', [KlaimController::class, 'store'])->name('klaim.store');
Route::get('/klaim/cek', [KlaimController::class, 'cek'])->name('klaim.cek');
Route::patch('/klaim/{kode}/batal', [KlaimController::class, 'batal'])->name('klaim.batal');

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/klaim', [AdminKlaimController::class, 'index'])->name('klaim.index');
        Route::get('/klaim/{klaim}', [AdminKlaimController::class, 'show'])->name('klaim.show');
        Route::patch('/klaim/{klaim}/setujui', [AdminKlaimController::class, 'setujui'])->name('klaim.setujui');
        Route::patch('/klaim/{klaim}/tolak', [AdminKlaimController::class, 'tolak'])->name('klaim.tolak');

        Route::resource('laporan-kehilangan', AdminLaporanKehilanganController::class);

        Route::resource('barang-temuan', AdminBarangTemuanController::class)
            ->parameters(['barang-temuan' => 'barangTemuan']);

        Route::resource('serah-terima', AdminSerahTerimaController::class)->only(['index', 'create', 'store', 'show']);
    });

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::resource('akun-admin', AkunAdminController::class)
        ->except(['show']);
});

require __DIR__ . '/auth.php';
