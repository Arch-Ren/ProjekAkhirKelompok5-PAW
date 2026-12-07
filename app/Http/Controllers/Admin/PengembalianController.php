<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\SerahTerima;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PengembalianController extends Controller
{
    /**
     * Halaman Pengembalian Barang Temuan (Layar 3 SDD v1.0 / UC-09 / SD-03).
     */
    public function index(Request $request): Response
    {
        $klaimDisetujui = DB::table('klaim')
            ->join('barang_temuan', 'klaim.id_barang', '=', 'barang_temuan.id_barang')
            ->join('mahasiswa', 'klaim.nim_pengklaim', '=', 'mahasiswa.nim')
            ->leftJoin('serah_terima', 'klaim.id_klaim', '=', 'serah_terima.id_klaim')
            ->where('klaim.status_klaim', Klaim::STATUS_DISETUJUI)
            ->whereNull('serah_terima.id_klaim')
            ->select(
                'klaim.id_klaim',
                'klaim.kode_klaim',
                'klaim.nim_pengklaim',
                'barang_temuan.id_barang',
                'barang_temuan.deskripsi_singkat',
                'barang_temuan.lokasi_ditemukan',
                'mahasiswa.nama as nama_pengklaim',
                'mahasiswa.email as email_pengklaim',
            )
            ->orderByDesc('klaim.id_klaim')
            ->get();

        $riwayatPengembalian = DB::table('serah_terima')
            ->join('klaim', 'serah_terima.id_klaim', '=', 'klaim.id_klaim')
            ->join('barang_temuan', 'klaim.id_barang', '=', 'barang_temuan.id_barang')
            ->join('mahasiswa', 'serah_terima.nim_pengambil', '=', 'mahasiswa.nim')
            ->select(
                'serah_terima.id_serah_terima',
                'serah_terima.id_klaim',
                'serah_terima.nim_pengambil',
                'serah_terima.metode_validasi',
                'serah_terima.waktu_serah_terima',
                'klaim.kode_klaim',
                'klaim.status_klaim',
                'barang_temuan.deskripsi_singkat',
                'barang_temuan.status_barang',
                'mahasiswa.nama as nama_pengambil',
            )
            ->orderByDesc('serah_terima.waktu_serah_terima')
            ->orderByDesc('serah_terima.id_serah_terima')
            ->limit(15)
            ->get();

        return Inertia::render('Admin/Pengembalian/Index', [
            'klaimDisetujui' => $klaimDisetujui,
            'riwayatPengembalian' => $riwayatPengembalian,
            'metodeOptions' => SerahTerima::METODE_OPTIONS,
            'selectedKlaimId' => $request->query('klaim'),
        ]);
    }

    /**
     * Validasi identitas pengambil & status klaim sesuai LF-BR-01 (SD-03).
     */
    public function validasiPengambil(Request $request): JsonResponse
    {
        $idInput = trim((string) $request->input('id_klaim', ''));
        $namaInput = trim((string) $request->input('nama_pengambil', ''));
        $nimInput = trim((string) $request->input('nim_pengambil', ''));

        if ($idInput === '' || $namaInput === '' || $nimInput === '') {
            return response()->json([
                'cocok' => false,
                'badge' => 'TIDAK COCOK / Belum Disetujui',
                'message' => 'ID Klaim, Nama Pengambil, dan NIM Pengambil wajib diisi sebelum validasi.',
            ]);
        }

        $klaim = $this->findKlaimByInput($idInput);

        if (! $klaim) {
            return response()->json([
                'cocok' => false,
                'badge' => 'TIDAK COCOK / Belum Disetujui',
                'message' => "Klaim dengan ID/kode \"{$idInput}\" tidak ditemukan di database.",
            ]);
        }

        if ($klaim->serahTerima !== null || $klaim->status_klaim === Klaim::STATUS_DIKEMBALIKAN) {
            return response()->json([
                'cocok' => false,
                'badge' => 'TIDAK COCOK / Belum Disetujui',
                'message' => "Klaim {$klaim->kode_klaim} sudah berstatus Dikembalikan dan telah diserahterimakan.",
            ]);
        }

        if ($klaim->status_klaim !== Klaim::STATUS_DISETUJUI) {
            return response()->json([
                'cocok' => false,
                'badge' => 'TIDAK COCOK / Belum Disetujui',
                'message' => "Klaim {$klaim->kode_klaim} masih berstatus {$klaim->status_klaim} (wajib Disetujui untuk serah terima).",
            ]);
        }

        $nimCocok = strcasecmp($nimInput, (string) $klaim->nim_pengklaim) === 0;
        $namaResmi = trim((string) ($klaim->mahasiswa?->nama ?? ''));
        $namaCocok = $namaResmi !== '' && strcasecmp($namaInput, $namaResmi) === 0;

        if (! $nimCocok || ! $namaCocok) {
            return response()->json([
                'cocok' => false,
                'badge' => 'TIDAK COCOK / Belum Disetujui',
                'message' => 'Identitas Nama atau NIM pengambil tidak sesuai dengan data mahasiswa pengklaim yang disetujui.',
            ]);
        }

        return response()->json([
            'cocok' => true,
            'badge' => 'COCOK — Klaim Disetujui & Identitas Sesuai',
            'message' => "Validasi berhasil untuk klaim {$klaim->kode_klaim} atas nama {$namaResmi} ({$klaim->nim_pengklaim}).",
            'klaim' => [
                'id_klaim' => $klaim->id_klaim,
                'kode_klaim' => $klaim->kode_klaim,
                'deskripsi_singkat' => $klaim->barangTemuan?->deskripsi_singkat,
                'nama_pengklaim' => $namaResmi,
                'nim_pengklaim' => $klaim->nim_pengklaim,
            ],
        ]);
    }

    /**
     * Catat serah terima pengembalian barang secara atomik (DB::transaction)
     * dan ubah status klaim serta barang temuan menjadi Dikembalikan.
     */
    public function catatSerahTerima(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_klaim' => ['required', 'string', 'max:50'],
            'nama_pengambil' => ['required', 'string', 'max:100'],
            'nim_pengambil' => ['required', 'string', 'max:20', 'exists:mahasiswa,nim'],
            'metode_validasi' => ['required', 'string', Rule::in(SerahTerima::METODE_OPTIONS)],
        ], [
            'id_klaim.required' => 'ID Klaim wajib diisi.',
            'nama_pengambil.required' => 'Nama pengambil wajib diisi.',
            'nim_pengambil.required' => 'NIM pengambil wajib diisi.',
            'nim_pengambil.exists' => 'NIM pengambil tidak terdaftar di data mahasiswa.',
            'metode_validasi.required' => 'Metode validasi wajib dipilih.',
            'metode_validasi.in' => 'Metode validasi harus Scan QR atau Scan KTM.',
        ]);

        $klaim = $this->findKlaimByInput($validated['id_klaim']);

        if (! $klaim || $klaim->status_klaim !== Klaim::STATUS_DISETUJUI || $klaim->serahTerima !== null) {
            return redirect()
                ->route('admin.pengembalian.index')
                ->with('error', 'Pengembalian ditolak: klaim tidak ditemukan, belum disetujui, atau sudah dikembalikan.');
        }

        $namaResmi = trim((string) ($klaim->mahasiswa?->nama ?? ''));
        if (
            strcasecmp(trim($validated['nim_pengambil']), (string) $klaim->nim_pengklaim) !== 0
            || strcasecmp(trim($validated['nama_pengambil']), $namaResmi) !== 0
        ) {
            return redirect()
                ->route('admin.pengembalian.index')
                ->with('error', 'Pengembalian ditolak (LF-BR-01): identitas pengambil tidak sesuai dengan klaim yang disetujui.');
        }

        $waktu = now();
        $serahTerima = DB::transaction(function () use ($klaim, $validated, $waktu): SerahTerima {
            $record = SerahTerima::create([
                'id_klaim' => $klaim->id_klaim,
                'nim_pengambil' => $klaim->nim_pengklaim,
                'metode_validasi' => SerahTerima::normalizeMetode($validated['metode_validasi']),
                'waktu_serah_terima' => $waktu,
            ]);

            $klaim->update([
                'status_klaim' => Klaim::STATUS_DIKEMBALIKAN,
            ]);

            if ($klaim->barangTemuan) {
                $klaim->barangTemuan->update([
                    'status_barang' => BarangTemuan::STATUS_DIKEMBALIKAN,
                ]);
            }

            return $record;
        });

        return redirect()
            ->route('admin.pengembalian.index')
            ->with('success', "Serah terima barang untuk klaim {$klaim->kode_klaim} berhasil dicatat. Status klaim & barang diperbarui menjadi Dikembalikan.")
            ->with('bukti_serah_terima', [
                'id_serah_terima' => $serahTerima->id_serah_terima,
                'id_klaim' => $klaim->id_klaim,
                'kode_klaim' => $klaim->kode_klaim,
                'deskripsi_singkat' => $klaim->barangTemuan?->deskripsi_singkat,
                'nama_pengambil' => $namaResmi,
                'nim_pengambil' => $klaim->nim_pengklaim,
                'metode_validasi' => $serahTerima->metode_validasi,
                'waktu_serah_terima' => $waktu->toIso8601String(),
                'status_klaim' => Klaim::STATUS_DIKEMBALIKAN,
                'status_barang' => BarangTemuan::STATUS_DIKEMBALIKAN,
            ]);
    }

    private function findKlaimByInput(string $input): ?Klaim
    {
        $clean = trim($input);

        return Klaim::query()
            ->with(['mahasiswa:nim,nama,email,prodi', 'barangTemuan', 'serahTerima'])
            ->where(function ($query) use ($clean): void {
                if (ctype_digit($clean)) {
                    $query->where('id_klaim', (int) $clean)
                        ->orWhere('kode_klaim', strtoupper($clean));
                } else {
                    $query->where('kode_klaim', strtoupper($clean));
                }
            })
            ->first();
    }
}
