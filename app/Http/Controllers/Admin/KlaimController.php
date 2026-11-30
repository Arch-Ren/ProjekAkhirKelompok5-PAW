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
}
