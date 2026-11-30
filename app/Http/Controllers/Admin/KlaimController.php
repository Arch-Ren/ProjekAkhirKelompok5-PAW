<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Klaim;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class KlaimController extends Controller
{
    /**
     * Menampilkan daftar klaim dari database untuk admin (satpam),
     * disinkronkan dengan data barang temuan, mahasiswa, dan serah terima.
     * Mengembalikan JSON jika diminta oleh klien API/Postman (Accept: application/json).
     */
    public function index(Request $request): JsonResponse|InertiaResponse
    {
        $statusFilter = $request->query('status');
        $validStatus = is_string($statusFilter) && in_array($statusFilter, Klaim::allStatuses(), true)
            ? $statusFilter
            : null;

        $query = Klaim::query()
            ->with('serahTerima:id_serah_terima,id_klaim,nim_pengambil,metode_validasi,waktu_serah_terima')
            ->orderByRaw('CASE WHEN status_klaim = ? THEN 0 ELSE 1 END', [Klaim::STATUS_DIAJUKAN])
            ->orderByDesc('tanggal_klaim')
            ->orderByDesc('id_klaim');

        if ($validStatus !== null) {
            $query->where('status_klaim', $validStatus);
        }

        $klaim = $query->paginate(10)->withQueryString();

        // Ambil ringkasan barang_temuan & mahasiswa untuk item pada halaman aktif
        $barangIds = $klaim->getCollection()->pluck('id_barang')->filter()->unique()->values();
        $nims = $klaim->getCollection()->pluck('nim_pengklaim')->filter()->unique()->values();

        $barangMap = $barangIds->isNotEmpty()
            ? DB::table('barang_temuan')
                ->whereIn('id_barang', $barangIds)
                ->select('id_barang', 'deskripsi_singkat', 'lokasi_ditemukan', 'status_barang')
                ->get()
                ->keyBy('id_barang')
            : collect();

        $mahasiswaMap = $nims->isNotEmpty()
            ? DB::table('mahasiswa')
                ->whereIn('nim', $nims)
                ->select('nim', 'nama', 'email', 'prodi')
                ->get()
                ->keyBy('nim')
            : collect();

        $klaim->through(function (Klaim $item) use ($barangMap, $mahasiswaMap) {
            $item->setAttribute('barang_temuan', $barangMap->get($item->id_barang));
            $item->setAttribute('mahasiswa', $mahasiswaMap->get($item->nim_pengklaim));

            return $item;
        });

        $payload = [
            'klaim' => $klaim,
            'filters' => [
                'status' => $validStatus,
            ],
            'statusKlaim' => Klaim::statusOptions(),
        ];

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('Admin/Klaim/Index', $payload);
    }

    /**
     * Menampilkan detail satu klaim berdampingan dengan detail barang temuan
     * (termasuk ciri_khusus dan data penemu yang bersifat privat) untuk verifikasi admin.
     */
    public function show(Request $request, Klaim $klaim): JsonResponse|InertiaResponse
    {
        $klaim->load('serahTerima:id_serah_terima,id_klaim,nim_pengambil,metode_validasi,waktu_serah_terima,created_at');

        $barangTemuan = DB::table('barang_temuan')
            ->leftJoin('penemu', 'barang_temuan.id_penemu', '=', 'penemu.id_penemu')
            ->where('barang_temuan.id_barang', $klaim->id_barang)
            ->select(
                'barang_temuan.id_barang',
                'barang_temuan.id_penemu',
                'barang_temuan.foto_barang',
                'barang_temuan.deskripsi_singkat',
                'barang_temuan.ciri_khusus',
                'barang_temuan.lokasi_ditemukan',
                'barang_temuan.waktu_ditemukan',
                'barang_temuan.status_barang',
                'barang_temuan.tindak_lanjut',
                'barang_temuan.tanggal_tindak_lanjut',
                'penemu.nama_penemu',
                'penemu.status_penemu',
                'penemu.nim as nim_penemu',
            )
            ->first();

        $mahasiswa = DB::table('mahasiswa')
            ->where('nim', $klaim->nim_pengklaim)
            ->select('nim', 'nama', 'email', 'prodi')
            ->first();

        $klaim->setAttribute('barang_temuan', $barangTemuan);
        $klaim->setAttribute('mahasiswa', $mahasiswa);

        $klaimLainQuery = Klaim::query()
            ->where('id_barang', $klaim->id_barang)
            ->where('id_klaim', '!=', $klaim->id_klaim);

        $payload = [
            'klaim' => $klaim,
            'statusKlaim' => Klaim::statusOptions(),
            'ringkasanBarang' => [
                'jumlah_klaim_lain' => (clone $klaimLainQuery)->count(),
                'sudah_ada_disetujui' => (clone $klaimLainQuery)
                    ->where('status_klaim', Klaim::STATUS_DISETUJUI)
                    ->exists(),
            ],
        ];

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('Admin/Klaim/Show', $payload);
    }
}
