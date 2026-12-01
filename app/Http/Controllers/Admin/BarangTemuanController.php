<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BarangTemuanRequest;
use App\Models\BarangTemuan;
use App\Models\Penemu;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BarangTemuanController extends Controller
{
    /**
     * Daftar barang temuan (admin) + pencarian & filter status.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['q', 'status']);

        $barang = BarangTemuan::with('penemu')
            ->when($filters['q'] ?? null, function ($query, $q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('deskripsi_singkat', 'like', "%{$q}%")
                        ->orWhere('lokasi_ditemukan', 'like', "%{$q}%")
                        ->orWhereHas('penemu', fn ($p) => $p->where('nama_penemu', 'like', "%{$q}%"));
                });
            })
            ->when($filters['status'] ?? null, fn ($query, $v) => $query->where('status_barang', $v))
            ->orderByDesc('waktu_ditemukan')
            ->orderByDesc('id_barang')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/BarangTemuan/Index', [
            'barang' => $barang,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
            'statusList' => BarangTemuan::STATUS,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/BarangTemuan/Create', $this->formOptions());
    }

    public function store(BarangTemuanRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $penemu = $this->resolvePenemu($data);
        $path = $request->file('foto_barang')->store('barang-temuan', 'public');

        BarangTemuan::create([
            'id_penemu' => $penemu->id_penemu,
            'foto_barang' => $path,
            'deskripsi_singkat' => $data['deskripsi_singkat'],
            'ciri_khusus' => $data['ciri_khusus'] ?? null,
            'lokasi_ditemukan' => $data['lokasi_ditemukan'],
            'waktu_ditemukan' => $data['waktu_ditemukan'],
            'status_barang' => 'Tersimpan',
        ]);

        return redirect()
            ->route('admin.barang-temuan.index')
            ->with('success', 'Barang temuan berhasil dicatat.');
    }

    /**
     * Detail barang + bukti penyerahan untuk penemu (LF-F-04).
     */
    public function show(BarangTemuan $barangTemuan): Response
    {
        return Inertia::render('Admin/BarangTemuan/Show', [
            'barang' => $barangTemuan->load('penemu'),
        ]);
    }

    public function edit(BarangTemuan $barangTemuan): Response
    {
        return Inertia::render('Admin/BarangTemuan/Edit', [
            'barang' => $barangTemuan->load('penemu'),
            ...$this->formOptions(),
        ]);
    }

    public function update(BarangTemuanRequest $request, BarangTemuan $barangTemuan): RedirectResponse
    {
        $data = $request->validated();

        $penemu = $this->resolvePenemu($data);
        $hasTindakLanjut = ! empty($data['tindak_lanjut']);

        $attributes = [
            'id_penemu' => $penemu->id_penemu,
            'deskripsi_singkat' => $data['deskripsi_singkat'],
            'ciri_khusus' => $data['ciri_khusus'] ?? null,
            'lokasi_ditemukan' => $data['lokasi_ditemukan'],
            'waktu_ditemukan' => $data['waktu_ditemukan'],
            'status_barang' => $data['status_barang'],
            'tindak_lanjut' => $hasTindakLanjut ? $data['tindak_lanjut'] : null,
            'tanggal_tindak_lanjut' => $hasTindakLanjut ? ($data['tanggal_tindak_lanjut'] ?? null) : null,
        ];

        $fotoLama = null;
        if ($request->hasFile('foto_barang')) {
            $fotoLama = $barangTemuan->foto_barang;
            $attributes['foto_barang'] = $request->file('foto_barang')->store('barang-temuan', 'public');
        }

        $barangTemuan->update($attributes);

        if ($fotoLama) {
            Storage::disk('public')->delete($fotoLama);
        }

        return redirect()
            ->route('admin.barang-temuan.show', $barangTemuan)
            ->with('success', 'Data barang temuan berhasil diperbarui.');
    }

    /**
     * Hapus permanen. Ditolak jika barang sudah punya klaim, karena
     * relasi klaim -> barang_temuan memakai restrictOnDelete.
     * Untuk barang seperti itu, ubah statusnya (mis. Tidak Diklaim).
     */
    public function destroy(BarangTemuan $barangTemuan): RedirectResponse
    {
        $punyaKlaim = DB::table('klaim')
            ->where('id_barang', $barangTemuan->id_barang)
            ->exists();

        if ($punyaKlaim) {
            return redirect()
                ->route('admin.barang-temuan.index')
                ->with('error', 'Barang tidak bisa dihapus karena sudah memiliki klaim. Ubah statusnya saja.');
        }

        $foto = $barangTemuan->foto_barang;
        $barangTemuan->delete();
        Storage::disk('public')->delete($foto);

        return redirect()
            ->route('admin.barang-temuan.index')
            ->with('success', 'Barang temuan berhasil dihapus.');
    }

    /**
     * Penemu yang sama (nim + nama + status) dipakai ulang, bukan dibuat dobel.
     *
     * @param  array<string, mixed>  $data
     */
    private function resolvePenemu(array $data): Penemu
    {
        return Penemu::firstOrCreate([
            'nim' => $data['status_penemu'] === 'Mahasiswa' ? ($data['nim'] ?? null) : null,
            'nama_penemu' => $data['nama_penemu'],
            'status_penemu' => $data['status_penemu'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'statusPenemuList' => Penemu::STATUS,
            'statusBarangList' => BarangTemuan::STATUS,
        ];
    }
}
