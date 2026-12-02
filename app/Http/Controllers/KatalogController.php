<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class KatalogController extends Controller
{
    /**
     * Katalog publik barang temuan (view v_katalog_publik) dengan
     * pencarian kata kunci, filter lokasi, dan filter tanggal ditemukan.
     */
    public function __invoke(Request $request): Response
    {
        $lokasiOptions = array_values(config('lostfound.lokasi', []));

        $q = trim((string) $request->query('q', ''));
        $lokasiInput = trim((string) $request->query('lokasi', ''));
        $lokasi = in_array($lokasiInput, $lokasiOptions, true) ? $lokasiInput : '';
        $tanggalInput = trim((string) $request->query('tanggal', ''));
        $tanggal = $this->tanggalValid($tanggalInput) ? $tanggalInput : '';

        try {
            $barangTemuan = DB::table('v_katalog_publik')
                ->when($q !== '', fn ($query) => $query->where(fn ($sub) => $sub
                    ->where('deskripsi_singkat', 'like', "%{$q}%")
                    ->orWhere('lokasi_ditemukan', 'like', "%{$q}%")))
                ->when($lokasi !== '', fn ($query) => $query->where(fn ($sub) => $sub
                    ->where('lokasi_ditemukan', $lokasi)
                    ->orWhere('lokasi_ditemukan', 'like', "%{$lokasi}%")))
                ->when($tanggal !== '', fn ($query) => $query->whereDate('waktu_ditemukan', $tanggal))
                ->orderByDesc('waktu_ditemukan')
                ->orderByDesc('id_barang')
                ->paginate(10)
                ->withQueryString();
        } catch (\Throwable $e) {
            report($e);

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
                'tanggal' => $tanggal,
            ],
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
        ]);
    }

    /**
     * Tanggal dianggap valid hanya jika berformat Y-m-d dan benar-benar ada di kalender.
     */
    private function tanggalValid(string $tanggal): bool
    {
        if (! preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $tanggal, $m)) {
            return false;
        }

        return checkdate((int) $m[2], (int) $m[3], (int) $m[1]);
    }
}
