<?php

use App\Http\Controllers\LaporanKehilanganController;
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

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/admin/klaim', function () {
        return Inertia::render('Admin/Klaim/Index');
    })->name('admin.klaim.index');

    Route::get('/admin/laporan-kehilangan', function () {
        return Inertia::render('Admin/LaporanKehilangan/Index');
    })->name('admin.laporan-kehilangan.index');

    Route::get('/admin/barang-temuan', function () {
        return Inertia::render('Admin/BarangTemuan/Index');
    })->name('admin.barang-temuan.index');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::resource('laporan-kehilangan', LaporanKehilanganController::class);
});

require __DIR__.'/auth.php';
