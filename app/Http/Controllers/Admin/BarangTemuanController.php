<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BarangTemuanRequest;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\Penemu;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BarangTemuanController extends Controller
{
    public function __construct(
        private readonly ImageUploadService $imageUploadService,
    ) {}
    /**
     * Daftar barang temuan (admin) + pencarian & filter status.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['q', 'status', 'lokasi']);

        $barang = BarangTemuan::with('penemu')
            ->withCount('klaim')
            ->when($filters['q'] ?? null, function ($query, $q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('deskripsi_singkat', 'like', "%{$q}%")
                        ->orWhere('lokasi_ditemukan', 'like', "%{$q}%")
                        ->orWhereHas('penemu', fn ($p) => $p->where('nama_penemu', 'like', "%{$q}%"));
                });
            })
            ->when($filters['status'] ?? null, fn ($query, $v) => $query->where('status_barang', $v))
            ->when($filters['lokasi'] ?? null, fn ($query, $lok) => $query->where(fn ($sub) => $sub
                ->where('lokasi_ditemukan', $lok)
                ->orWhere('lokasi_ditemukan', 'like', "%{$lok}%")))
            ->orderByDesc('waktu_ditemukan')
            ->orderByDesc('id_barang')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/BarangTemuan/Index', [
            'barang' => $barang,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $filters['status'] ?? '',
                'lokasi' => $filters['lokasi'] ?? '',
            ],
            'statusList' => BarangTemuan::STATUS,
            'statusPenemuList' => Penemu::STATUS,
            'lokasiList' => array_values(config('lostfound.lokasi', [])),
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
        $path = $this->imageUploadService->storeAsWebp(
            $request->file('foto_barang'),
            'barang-temuan',
        );

        $barang = BarangTemuan::create([
            'id_penemu' => $penemu->id_penemu,
            'foto_barang' => $path,
            'deskripsi_singkat' => $data['deskripsi_singkat'],
            'ciri_khusus' => $data['ciri_khusus'] ?? null,
            'lokasi_ditemukan' => $data['lokasi_ditemukan'],
            'waktu_ditemukan' => $data['waktu_ditemukan'],
            'status_barang' => BarangTemuan::STATUS_TERSIMPAN,
        ]);

        return redirect()
            ->route('admin.barang-temuan.index')
            ->with('success', 'Barang temuan berhasil dicatat.')
            ->with('bukti_penyerahan', [
                'id_barang' => $barang->id_barang,
                'deskripsi_singkat' => $barang->deskripsi_singkat,
                'kategori' => $data['kategori'] ?? null,
                'lokasi_ditemukan' => $barang->lokasi_ditemukan,
                'nama_penemu' => $penemu->nama_penemu,
                'status_penemu' => $penemu->status_penemu,
                'waktu_penyerahan' => now()->toIso8601String(),
                'status_barang' => $barang->status_barang,
            ]);
    }

    /**
     * Detail barang + bukti penyerahan untuk penemu (LF-F-04).
     */
    public function show(BarangTemuan $barangTemuan): Response
    {
        $barangTemuan->load([
            'penemu',
            'klaim' => fn ($query) => $query
                ->with('mahasiswa')
                ->orderByDesc('id_klaim'),
        ]);

        return Inertia::render('Admin/BarangTemuan/Show', [
            'barang' => $barangTemuan,
            'statusBarangList' => BarangTemuan::STATUS,
            'statusKlaim' => [
                'DIAJUKAN' => Klaim::STATUS_DIAJUKAN,
                'DISETUJUI' => Klaim::STATUS_DISETUJUI,
                'DITOLAK' => Klaim::STATUS_DITOLAK,
                'DIKEMBALIKAN' => Klaim::STATUS_DIKEMBALIKAN,
            ],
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
            $attributes['foto_barang'] = $this->imageUploadService->storeAsWebp(
                $request->file('foto_barang'),
                'barang-temuan',
            );
        }

        $barangTemuan->update($attributes);

        if ($fotoLama) {
            $this->imageUploadService->delete($fotoLama);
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
        $this->imageUploadService->delete($foto);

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
            'nim' => $data['status_penemu'] === Penemu::STATUS_MAHASISWA ? ($data['nim'] ?? null) : null,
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
            'lokasiList' => array_values(config('lostfound.lokasi', [])),
        ];
    }
}
