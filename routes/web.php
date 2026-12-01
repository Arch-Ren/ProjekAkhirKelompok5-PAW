<?php

use App\Http\Controllers\Admin\BarangTemuanController as AdminBarangTemuanController;
use App\Http\Controllers\Admin\KlaimController as AdminKlaimController;
use App\Http\Controllers\Admin\LaporanKehilanganController as AdminLaporanKehilanganController;
use App\Http\Controllers\Admin\SerahTerimaController as AdminSerahTerimaController;
use App\Http\Controllers\AkunAdminController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/klaim', [AdminKlaimController::class, 'index'])->name('klaim.index');
        Route::get('/klaim/{klaim}', [AdminKlaimController::class, 'show'])->name('klaim.show');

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
