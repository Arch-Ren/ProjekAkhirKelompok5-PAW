<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSerahTerimaRequest;
use App\Models\BarangTemuan;
use App\Models\Klaim;
use App\Models\SerahTerima;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SerahTerimaController extends Controller
{
    /**
     * Tampilkan daftar serah terima, terbaru di atas.
     */
    public function index(Request $request): Response
    {
        $serahTerima = DB::table('serah_terima')
            ->join('klaim', 'serah_terima.id_klaim', '=', 'klaim.id_klaim')
            ->join('barang_temuan', 'klaim.id_barang', '=', 'barang_temuan.id_barang')
            ->join('mahasiswa', 'serah_terima.nim_pengambil', '=', 'mahasiswa.nim')
            ->when($request->q, fn ($query, $q) => $query->where(fn ($sub) => $sub
                ->where('klaim.kode_klaim', 'like', "%{$q}%")
                ->orWhere('barang_temuan.deskripsi_singkat', 'like', "%{$q}%")
                ->orWhere('mahasiswa.nama', 'like', "%{$q}%")
                ->orWhere('serah_terima.nim_pengambil', 'like', "%{$q}%")))
            ->select(
                'serah_terima.id_serah_terima',
                'serah_terima.nim_pengambil',
                'serah_terima.metode_validasi',
                'serah_terima.waktu_serah_terima',
                'serah_terima.created_at',
                'klaim.id_klaim',
                'klaim.kode_klaim',
                'barang_temuan.deskripsi_singkat',
                'mahasiswa.nama as nama_pengambil',
            )
            ->orderByDesc('serah_terima.waktu_serah_terima')
            ->orderByDesc('serah_terima.id_serah_terima')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/SerahTerima/Index', [
            'serahTerima' => $serahTerima,
            'filters'     => $request->only('q'),
        ]);
    }

    /**
     * Tampilkan form input serah terima.
     * Hanya klaim berstatus 'Disetujui' yang belum punya serah terima yang ditampilkan.
     */
    public function create(Request $request): Response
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
                'barang_temuan.deskripsi_singkat',
                'mahasiswa.nama as nama_pengklaim',
                'mahasiswa.nim as nim_pengklaim_detail',
            )
            ->orderByDesc('klaim.id_klaim')
            ->get();

        return Inertia::render('Admin/SerahTerima/Create', [
            'klaimDisetujui'  => $klaimDisetujui,
            'metodeOptions'   => SerahTerima::METODE_OPTIONS,
            'selectedKlaimId' => $request->query('klaim'),
        ]);
    }

    /**
     * Simpan serah terima baru dalam satu transaksi database.
     */
    public function store(StoreSerahTerimaRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $serahTerima = DB::transaction(function () use ($validated) {
            // Ambil data klaim untuk mendapatkan id_barang
            $klaim = DB::table('klaim')
                ->where('id_klaim', $validated['id_klaim'])
                ->first();

            // Buat catatan serah terima
            $serahTerima = SerahTerima::create([
                'id_klaim'           => $validated['id_klaim'],
                'nim_pengambil'      => $validated['nim_pengambil'],
                'metode_validasi'    => $validated['metode_validasi'],
                'waktu_serah_terima' => $validated['waktu_serah_terima'],
            ]);

            // Ubah status klaim menjadi 'Dikembalikan'
            DB::table('klaim')
                ->where('id_klaim', $validated['id_klaim'])
                ->update(['status_klaim' => Klaim::STATUS_DIKEMBALIKAN]);

            // Ubah status barang temuan menjadi 'Dikembalikan'
            DB::table('barang_temuan')
                ->where('id_barang', $klaim->id_barang)
                ->update(['status_barang' => BarangTemuan::STATUS_DIKEMBALIKAN]);

            return $serahTerima;
        });

        return redirect()->route('admin.serah-terima.show', $serahTerima->id_serah_terima)
            ->with('success', 'Serah terima berhasil dicatat.');
    }

    /**
     * Tampilkan bukti serah terima (siap cetak). Tidak ada edit atau hapus.
     */
    public function show(SerahTerima $serahTerima): Response
    {
        $data = DB::table('serah_terima')
            ->join('klaim', 'serah_terima.id_klaim', '=', 'klaim.id_klaim')
            ->join('barang_temuan', 'klaim.id_barang', '=', 'barang_temuan.id_barang')
            ->join('mahasiswa', 'serah_terima.nim_pengambil', '=', 'mahasiswa.nim')
            ->where('serah_terima.id_serah_terima', $serahTerima->id_serah_terima)
            ->select(
                'serah_terima.id_serah_terima',
                'serah_terima.nim_pengambil',
                'serah_terima.metode_validasi',
                'serah_terima.waktu_serah_terima',
                'serah_terima.created_at',
                'klaim.id_klaim',
                'klaim.kode_klaim',
                'barang_temuan.id_barang',
                'barang_temuan.deskripsi_singkat',
                'barang_temuan.lokasi_ditemukan',
                'barang_temuan.foto_barang',
                'mahasiswa.nama as nama_pengambil',
                'mahasiswa.email as email_pengambil',
            )
            ->first();

        abort_if(! $data, 404);

        return Inertia::render('Admin/SerahTerima/Show', [
            'serahTerima' => $data,
        ]);
    }
}
