<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TolakKlaimRequest;
use App\Mail\StatusKlaimMail;
use App\Models\Klaim;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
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
            ->with([
                'barangTemuan:id_barang,foto_barang,deskripsi_singkat,ciri_khusus,lokasi_ditemukan,waktu_ditemukan,status_barang',
                'mahasiswa:nim,nama,email,prodi',
                'serahTerima:id_serah_terima,id_klaim,nim_pengambil,metode_validasi,waktu_serah_terima',
            ])
            ->orderByRaw('CASE WHEN status_klaim = ? THEN 0 ELSE 1 END', [Klaim::STATUS_DIAJUKAN])
            ->orderByDesc('tanggal_klaim')
            ->orderByDesc('id_klaim');

        if ($validStatus !== null) {
            $query->where('status_klaim', $validStatus);
        }

        $klaim = $query->paginate(10)->withQueryString();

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
        $klaim->load([
            'barangTemuan.penemu',
            'mahasiswa:nim,nama,email,prodi',
            'serahTerima:id_serah_terima,id_klaim,nim_pengambil,metode_validasi,waktu_serah_terima,created_at',
        ]);

        $klaimLainQuery = Klaim::query()
            ->where('id_barang', $klaim->id_barang)
            ->where('id_klaim', '!=', $klaim->id_klaim);

        $payload = [
            'klaim' => $klaim,
            'statusKlaim' => Klaim::statusOptions(),
            'ringkasanBarang' => [
                'jumlah_klaim_lain' => (clone $klaimLainQuery)->count(),
                'jumlah_klaim_diajukan_lain' => (clone $klaimLainQuery)
                    ->where('status_klaim', Klaim::STATUS_DIAJUKAN)
                    ->count(),
                'sudah_ada_disetujui' => (clone $klaimLainQuery)
                    ->whereIn('status_klaim', [
                        Klaim::STATUS_DISETUJUI,
                        Klaim::STATUS_DIKEMBALIKAN,
                    ])
                    ->exists(),
            ],
        ];

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json($payload);
        }

        return Inertia::render('Admin/Klaim/Show', $payload);
    }

    /**
     * Menyetujui satu klaim berstatus Diajukan dalam DB::transaction.
     * Aturan bisnis: satu barang hanya boleh punya satu klaim Disetujui;
     * klaim Diajukan lain untuk barang yang sama otomatis ditolak, lalu email dikirim.
     */
    public function setujui(Request $request, Klaim $klaim): JsonResponse|RedirectResponse
    {
        if ($klaim->status_klaim !== Klaim::STATUS_DIAJUKAN) {
            $statusCode = $klaim->status_klaim === Klaim::STATUS_DIKEMBALIKAN ? 409 : 422;
            $pesan = $klaim->status_klaim === Klaim::STATUS_DIKEMBALIKAN
                ? '409 Conflict: Klaim sudah berstatus Dikembalikan dan tidak dapat diverifikasi ulang.'
                : 'Hanya klaim berstatus Diajukan yang dapat disetujui.';

            if ($request->wantsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => $pesan], $statusCode);
            }

            $targetRoute = $request->boolean('from_index')
                ? route('admin.klaim.index')
                : route('admin.klaim.show', $klaim);

            return redirect($targetRoute)
                ->with('error', $pesan);
        }

        $klaimDitolakOtomatis = collect();
        $sudahAdaDisetujui = false;

        DB::transaction(function () use ($klaim, &$klaimDitolakOtomatis, &$sudahAdaDisetujui): void {
            // Kunci baris klaim milik barang yang sama agar tidak terjadi race condition
            $klaimTerkunci = Klaim::query()
                ->where('id_barang', $klaim->id_barang)
                ->lockForUpdate()
                ->get();

            $target = $klaimTerkunci->firstWhere('id_klaim', $klaim->id_klaim);
            if (! $target || $target->status_klaim !== Klaim::STATUS_DIAJUKAN) {
                $sudahAdaDisetujui = true;

                return;
            }

            $adaYangDisetujui = $klaimTerkunci->contains(
                function ($item) use ($klaim): bool {
                    /** @var Klaim $item */
                    return $item->id_klaim !== $klaim->id_klaim
                        && in_array($item->status_klaim, [
                            Klaim::STATUS_DISETUJUI,
                            Klaim::STATUS_DIKEMBALIKAN,
                        ], true);
                },
            );

            if ($adaYangDisetujui) {
                $sudahAdaDisetujui = true;

                return;
            }

            $target->update([
                'status_klaim' => Klaim::STATUS_DISETUJUI,
                'alasan_penolakan' => null,
            ]);

            $klaimLainDiajukan = $klaimTerkunci->filter(
                function ($item) use ($klaim): bool {
                    /** @var Klaim $item */
                    return $item->id_klaim !== $klaim->id_klaim
                        && $item->status_klaim === Klaim::STATUS_DIAJUKAN;
                },
            );

            foreach ($klaimLainDiajukan as $klaimLain) {
                $klaimLain->update([
                    'status_klaim' => Klaim::STATUS_DITOLAK,
                    'alasan_penolakan' => 'Klaim lain untuk barang ini telah disetujui oleh petugas.',
                ]);
                $klaimDitolakOtomatis->push($klaimLain);
            }
        });

        if ($sudahAdaDisetujui) {
            $pesan = 'Barang temuan ini sudah memiliki klaim yang disetujui atau telah dikembalikan.';

            if ($request->wantsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => $pesan], 409);
            }

            $targetRoute = $request->boolean('from_index')
                ? route('admin.klaim.index')
                : route('admin.klaim.show', $klaim);

            return redirect($targetRoute)
                ->with('error', $pesan);
        }

        $klaim->refresh();
        $this->kirimNotifikasiEmail($klaim);

        foreach ($klaimDitolakOtomatis as $klaimLain) {
            $klaimLain->refresh();
            $this->kirimNotifikasiEmail($klaimLain);
        }

        $pesanSukses = $klaimDitolakOtomatis->isNotEmpty()
            ? "Klaim {$klaim->kode_klaim} berhasil disetujui ({$klaimDitolakOtomatis->count()} klaim lain pada barang yang sama ditolak otomatis) dan notifikasi email telah dikirim."
            : "Klaim {$klaim->kode_klaim} berhasil disetujui dan notifikasi email telah dikirim.";

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'message' => $pesanSukses,
                'klaim' => $klaim->load(['barangTemuan', 'mahasiswa']),
            ]);
        }

        $targetRoute = $request->boolean('from_index')
            ? route('admin.klaim.index')
            : route('admin.klaim.show', $klaim);

        return redirect($targetRoute)
            ->with('success', $pesanSukses);
    }

    /**
     * Menolak klaim berstatus Diajukan beserta alasan_penolakan, lalu mengirim email ke mahasiswa.
     */
    public function tolak(TolakKlaimRequest $request, Klaim $klaim): JsonResponse|RedirectResponse
    {
        if ($klaim->status_klaim !== Klaim::STATUS_DIAJUKAN) {
            $statusCode = $klaim->status_klaim === Klaim::STATUS_DIKEMBALIKAN ? 409 : 422;
            $pesan = $klaim->status_klaim === Klaim::STATUS_DIKEMBALIKAN
                ? '409 Conflict: Klaim sudah berstatus Dikembalikan dan tidak dapat ditolak.'
                : 'Hanya klaim berstatus Diajukan yang dapat ditolak.';

            if ($request->wantsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => $pesan], $statusCode);
            }

            $targetRoute = $request->boolean('from_index')
                ? route('admin.klaim.index')
                : route('admin.klaim.show', $klaim);

            return redirect($targetRoute)
                ->with('error', $pesan);
        }

        DB::transaction(function () use ($request, $klaim): void {
            $klaim->update([
                'status_klaim' => Klaim::STATUS_DITOLAK,
                'alasan_penolakan' => $request->validated('alasan_penolakan'),
            ]);
        });

        $klaim->refresh();
        $this->kirimNotifikasiEmail($klaim);

        $pesanSukses = "Klaim {$klaim->kode_klaim} berhasil ditolak dan notifikasi email telah dikirim.";

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'message' => $pesanSukses,
                'klaim' => $klaim->load(['barangTemuan', 'mahasiswa']),
            ]);
        }

        $targetRoute = $request->boolean('from_index')
            ? route('admin.klaim.index')
            : route('admin.klaim.show', $klaim);

        return redirect($targetRoute)
            ->with('success', $pesanSukses);
    }

    /**
     * Kirim email notifikasi perubahan status klaim ke email mahasiswa pengklaim.
     */
    private function kirimNotifikasiEmail(Klaim $klaim): void
    {
        $klaim->loadMissing(['mahasiswa', 'barangTemuan']);
        $email = $klaim->mahasiswa?->email;

        if (! $email) {
            return;
        }

        try {
            Mail::to($email)->send(new StatusKlaimMail($klaim));
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirim email notifikasi status klaim.', [
                'kode_klaim' => $klaim->kode_klaim,
                'email' => $email,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
