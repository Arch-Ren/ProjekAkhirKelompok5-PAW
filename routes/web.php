<?php

use App\Http\Controllers\Admin\BarangTemuanController as AdminBarangTemuanController;
use App\Http\Controllers\Admin\KlaimController as AdminKlaimController;
use App\Http\Controllers\Admin\LaporanKehilanganController as AdminLaporanKehilanganController;
use App\Http\Controllers\Admin\PengembalianController as AdminPengembalianController;
use App\Http\Controllers\Admin\SerahTerimaController as AdminSerahTerimaController;
use App\Http\Controllers\AkunAdminController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KatalogController;
use App\Http\Controllers\KlaimController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/', KatalogController::class)->name('home');
Route::get('/katalog', KatalogController::class)->name('katalog.index');

Route::get('/klaim/ajukan/{barangTemuan}', [KlaimController::class, 'create'])->name('klaim.create');
Route::post('/klaim/ajukan/{barangTemuan}', [KlaimController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('klaim.store');
Route::get('/klaim/cek', [KlaimController::class, 'cek'])
    ->middleware('throttle:30,1')
    ->name('klaim.cek');
Route::patch('/klaim/{kode}/batal', [KlaimController::class, 'batal'])
    ->middleware('throttle:10,1')
    ->name('klaim.batal');

Route::get('/dashboard', DashboardController::class)
    ->middleware('auth')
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

        Route::get('/pengembalian', [AdminPengembalianController::class, 'index'])->name('pengembalian.index');
        Route::post('/pengembalian/validasi', [AdminPengembalianController::class, 'validasiPengambil'])->name('pengembalian.validasi');
        Route::post('/pengembalian', [AdminPengembalianController::class, 'catatSerahTerima'])->name('pengembalian.store');

        Route::resource('serah-terima', AdminSerahTerimaController::class)->only(['index', 'create', 'store', 'show']);
    });

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::resource('akun-admin', AkunAdminController::class)
        ->except(['show']);
});

require __DIR__ . '/auth.php';
