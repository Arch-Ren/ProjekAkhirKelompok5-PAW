<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreKlaimRequest;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Services\ImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class KlaimController extends Controller
{
    public function __construct(
        private readonly ImageUploadService $imageUploadService,
    ) {}
    /**
     * Form pengajuan klaim publik oleh mahasiswa untuk barang berstatus Tersimpan.
     * Tidak pernah mengirim data penemu maupun ciri_khusus barang ke halaman publik.
     */
    public function create(BarangTemuan $barangTemuan): RedirectResponse|Response
    {
        if (! $this->isBarangPublikTersimpan($barangTemuan)) {
            return redirect('/')
                ->with('error', 'Barang temuan ini sudah tidak tersedia untuk diklaim.');
        }

        return Inertia::render('Klaim/Ajukan', [
            'barang' => $this->toPublicBarang($barangTemuan),
        ]);
    }

    /**
     * Simpan pengajuan klaim baru, unggah foto_bukti ke disk public (klaim/),
     * generate kode_klaim unik, lalu arahkan ke halaman sukses.
     */
    public function store(StoreKlaimRequest $request, BarangTemuan $barangTemuan): RedirectResponse
    {
        if (! $this->isBarangPublikTersimpan($barangTemuan)) {
            return redirect('/')
                ->with('error', 'Barang temuan ini sudah tidak tersedia untuk diklaim.');
        }

        $validated = $request->validated();
        $fotoPath = $this->imageUploadService->storeAsWebp(
            $request->file('foto_bukti'),
            'klaim',
        );

        $klaim = Klaim::create([
            'id_barang' => $barangTemuan->id_barang,
            'kode_klaim' => Klaim::generateKodeKlaim(),
            'nim_pengklaim' => $validated['nim_pengklaim'],
            'deskripsi_ciri' => $validated['deskripsi_ciri'],
            'foto_bukti' => $fotoPath,
            'tanggal_klaim' => now()->toDateString(),
            'status_klaim' => Klaim::STATUS_DIAJUKAN,
            'alasan_penolakan' => null,
        ]);

        return redirect()
            ->route('klaim.cek', ['kode' => $klaim->kode_klaim])
            ->with('klaim_baru', $klaim->kode_klaim)
            ->with('success', 'Pengajuan klaim berhasil dikirim. Simpan kode klaim Anda untuk mengecek status.');
    }

    /**
     * Halaman publik cek status klaim berdasarkan kode_klaim.
     * Jika baru saja diajukan (flash klaim_baru), tampilkan halaman Sukses.jsx.
     */
    public function cek(Request $request): Response
    {
        $kode = strtoupper(trim((string) $request->query('kode', '')));
        $klaimData = null;

        if ($kode !== '') {
            $klaim = Klaim::query()
                ->with(['barangTemuan', 'mahasiswa:nim,nama,prodi', 'serahTerima:id_serah_terima,id_klaim,metode_validasi,waktu_serah_terima'])
                ->where('kode_klaim', $kode)
                ->first();

            if ($klaim) {
                $klaimData = $this->toPublicKlaim($klaim);
            }
        }

        if ($klaimData && $request->session()->get('klaim_baru') === $kode) {
            return Inertia::render('Klaim/Sukses', [
                'klaim' => $klaimData,
                'statusKlaim' => Klaim::statusOptions(),
            ]);
        }

        return Inertia::render('Klaim/Cek', [
            'kode' => $kode,
            'klaim' => $klaimData,
            'sudahDicari' => $kode !== '',
            'statusKlaim' => Klaim::statusOptions(),
        ]);
    }

    /**
     * Batalkan pengajuan klaim publik berdasarkan kode_klaim.
     * Hanya diperbolehkan jika status klaim masih Diajukan.
     */
    public function batal(string $kode): RedirectResponse
    {
        $kodeNormal = strtoupper(trim($kode));

        $klaim = Klaim::query()
            ->where('kode_klaim', $kodeNormal)
            ->firstOrFail();

        if ($klaim->status_klaim !== Klaim::STATUS_DIAJUKAN) {
            return redirect()
                ->route('klaim.cek', ['kode' => $klaim->kode_klaim])
                ->with('error', 'Klaim yang sudah diverifikasi atau dikembalikan tidak dapat dibatalkan.');
        }

        $fotoBukti = $klaim->foto_bukti;

        DB::transaction(function () use ($klaim): void {
            $klaim->delete();
        });

        $this->imageUploadService->delete($fotoBukti);

        return redirect()
            ->route('klaim.cek')
            ->with('success', "Pengajuan klaim {$kodeNormal} berhasil dibatalkan.");
    }

    private function isBarangPublikTersimpan(BarangTemuan $barang): bool
    {
        return $barang->status_barang === BarangTemuan::STATUS_TERSIMPAN;
    }

    /**
     * Proyeksi kolom publik barang_temuan (tanpa ciri_khusus dan tanpa data penemu).
     *
     * @return array<string, mixed>
     */
    private function toPublicBarang(BarangTemuan $barang): array
    {
        return [
            'id_barang' => $barang->id_barang,
            'foto_barang' => $barang->foto_barang,
            'foto_url' => $barang->foto_url,
            'deskripsi_singkat' => $barang->deskripsi_singkat,
            'lokasi_ditemukan' => $barang->lokasi_ditemukan,
            'waktu_ditemukan' => $barang->waktu_ditemukan?->toIso8601String(),
        ];
    }

    /**
     * Proyeksi aman data klaim untuk halaman publik (tanpa ciri_khusus & penemu).
     *
     * @return array<string, mixed>
     */
    private function toPublicKlaim(Klaim $klaim): array
    {
        return [
            'id_klaim' => $klaim->id_klaim,
            'kode_klaim' => $klaim->kode_klaim,
            'nim_pengklaim' => $klaim->nim_pengklaim,
            'deskripsi_ciri' => $klaim->deskripsi_ciri,
            'foto_bukti' => $klaim->foto_bukti,
            'tanggal_klaim' => $klaim->tanggal_klaim?->format('Y-m-d'),
            'status_klaim' => $klaim->status_klaim,
            'alasan_penolakan' => $klaim->alasan_penolakan,
            'mahasiswa' => $klaim->mahasiswa ? [
                'nim' => $klaim->mahasiswa->nim,
                'nama' => $klaim->mahasiswa->nama,
                'prodi' => $klaim->mahasiswa->prodi,
            ] : null,
            'barang_temuan' => $klaim->barangTemuan
                ? $this->toPublicBarang($klaim->barangTemuan)
                : null,
            'serah_terima' => $klaim->serahTerima ? [
                'metode_validasi' => $klaim->serahTerima->metode_validasi,
                'waktu_serah_terima' => $klaim->serahTerima->waktu_serah_terima?->toIso8601String(),
            ] : null,
        ];
    }
}
