<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\LaporanKehilanganRequest;
use App\Models\LaporanKehilangan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LaporanKehilanganController extends Controller
{
    public function index(Request $request): Response
    {
        $laporan = LaporanKehilangan::query()
            ->when($request->q, fn ($query, $q) => $query->where(fn ($sub) => $sub
                ->where('deskripsi_barang_hilang', 'like', "%{$q}%")
                ->orWhere('nama_pelapor', 'like', "%{$q}%")))
            ->latest()
            ->orderByDesc('id_laporan')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/LaporanKehilangan/Index', [
            'laporan' => $laporan,
            'filters' => $request->only('q'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/LaporanKehilangan/Create');
    }

    public function store(LaporanKehilanganRequest $request): RedirectResponse
    {
        LaporanKehilangan::create([
            ...$request->validated(),
            'tanggal_lapor' => now()->toDateString(),
        ]);

        return redirect()->route('admin.laporan-kehilangan.index')
            ->with('success', 'Laporan kehilangan berhasil ditambahkan.');
    }

    public function show(LaporanKehilangan $laporanKehilangan): Response
    {
        // shortcut: daftar barang temuan yang mirip belum ditampilkan, tambahkan setelah model BarangTemuan (BNA) masuk
        return Inertia::render('Admin/LaporanKehilangan/Show', [
            'laporan' => $laporanKehilangan,
        ]);
    }

    public function edit(LaporanKehilangan $laporanKehilangan): Response
    {
        return Inertia::render('Admin/LaporanKehilangan/Edit', [
            'laporan' => [
                ...$laporanKehilangan->toArray(),
                'perkiraan_waktu_input' => $laporanKehilangan->perkiraan_waktu?->format('Y-m-d\TH:i') ?? '',
            ],
        ]);
    }

    public function update(LaporanKehilanganRequest $request, LaporanKehilangan $laporanKehilangan): RedirectResponse
    {
        $laporanKehilangan->update($request->validated());

        return redirect()->route('admin.laporan-kehilangan.show', $laporanKehilangan)
            ->with('success', 'Laporan kehilangan berhasil diperbarui.');
    }

    public function destroy(LaporanKehilangan $laporanKehilangan): RedirectResponse
    {
        $laporanKehilangan->delete();

        return redirect()->route('admin.laporan-kehilangan.index')
            ->with('success', 'Laporan kehilangan berhasil dihapus.');
    }
}
