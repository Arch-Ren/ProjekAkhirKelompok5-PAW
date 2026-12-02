<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\LaporanKehilanganRequest;
use App\Models\BarangTemuan;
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
        return Inertia::render('Admin/LaporanKehilangan/Show', [
            'laporan' => $laporanKehilangan,
            'barangMirip' => $this->findSimilarBarangTemuan($laporanKehilangan),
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

    /**
     * Cari maksimal 5 barang temuan berstatus Tersimpan yang paling mirip
     * berdasarkan kata kunci deskripsi/ciri khusus, perkiraan lokasi, dan kedekatan waktu.
     *
     * @return array<int, array<string, mixed>>
     */
    private function findSimilarBarangTemuan(LaporanKehilangan $laporan): array
    {
        $keywords = $this->extractKeywords((string) $laporan->deskripsi_barang_hilang);
        $lokasiTokens = $this->extractLocationTokens((string) $laporan->perkiraan_lokasi);

        if ($keywords === [] && $lokasiTokens === []) {
            return [];
        }

        $candidates = BarangTemuan::query()
            ->where('status_barang', BarangTemuan::STATUS_TERSIMPAN)
            ->where(function ($query) use ($keywords, $lokasiTokens): void {
                foreach ($keywords as $word) {
                    $query->orWhere('deskripsi_singkat', 'like', "%{$word}%")
                        ->orWhere('ciri_khusus', 'like', "%{$word}%");
                }

                foreach ($lokasiTokens as $lok) {
                    $query->orWhere('lokasi_ditemukan', 'like', "%{$lok}%");
                }
            })
            ->orderByDesc('waktu_ditemukan')
            ->limit(30)
            ->get();

        $perkiraanWaktu = $laporan->perkiraan_waktu;

        return $candidates
            ->toBase()
            ->map(function ($item) use ($keywords, $lokasiTokens, $perkiraanWaktu): array {
                /** @var BarangTemuan $item */
                $descLower = mb_strtolower((string) $item->deskripsi_singkat);
                $ciriLower = mb_strtolower((string) ($item->ciri_khusus ?? ''));
                $lokLower = mb_strtolower((string) $item->lokasi_ditemukan);

                $skor = 0;
                $kataCocok = [];

                foreach ($keywords as $word) {
                    $matched = false;

                    if (str_contains($descLower, $word)) {
                        $skor += 3;
                        $matched = true;
                    }

                    if ($ciriLower !== '' && str_contains($ciriLower, $word)) {
                        $skor += 2;
                        $matched = true;
                    }

                    if ($matched) {
                        $kataCocok[] = $word;
                    }
                }

                $cocokLokasi = false;
                foreach ($lokasiTokens as $lok) {
                    if (str_contains($lokLower, $lok) || str_contains($lok, $lokLower)) {
                        $cocokLokasi = true;
                        break;
                    }
                }

                if ($cocokLokasi) {
                    $skor += 4;
                }

                if ($perkiraanWaktu && $item->waktu_ditemukan) {
                    $diffHours = $perkiraanWaktu->diffInHours($item->waktu_ditemukan, false);
                    if ($diffHours >= -24 && $diffHours <= 168) {
                        $skor += 1;
                    }
                }

                return [
                    'id_barang' => $item->id_barang,
                    'foto_barang' => $item->foto_barang,
                    'foto_url' => $item->foto_url,
                    'deskripsi_singkat' => $item->deskripsi_singkat,
                    'ciri_khusus' => $item->ciri_khusus,
                    'lokasi_ditemukan' => $item->lokasi_ditemukan,
                    'waktu_ditemukan' => $item->waktu_ditemukan?->toIso8601String(),
                    'cocok_lokasi' => $cocokLokasi,
                    'kata_cocok' => array_values(array_unique($kataCocok)),
                    'skor' => $skor,
                ];
            })
            ->filter(fn (array $item): bool => $item['skor'] > 0)
            ->sort(function (array $a, array $b): int {
                if ($a['skor'] !== $b['skor']) {
                    return $b['skor'] <=> $a['skor'];
                }

                return strcmp((string) ($b['waktu_ditemukan'] ?? ''), (string) ($a['waktu_ditemukan'] ?? ''));
            })
            ->take(5)
            ->values()
            ->all();
    }

    /**
     * @return array<int, string>
     */
    private function extractKeywords(string $text): array
    {
        $stopwords = [
            'yang', 'dan', 'atau', 'dengan', 'untuk', 'pada', 'dari', 'dalam',
            'dekat', 'sekitar', 'milik', 'warna', 'hilang', 'barang', 'bagian',
            'kecil', 'besar', 'sudah', 'belum', 'tolong', 'bisa', 'ada', 'ini',
            'itu', 'saya', 'punya', 'kemarin', 'hari', 'pagi', 'siang', 'sore',
            'malam', 'gedung', 'lantai', 'ruang', 'area', 'seperti', 'adalah',
        ];
        $shortAllow = ['hp', 'id', 'pc', 'sd', 'ub'];

        $tokens = preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($text), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        $filtered = [];
        foreach ($tokens as $token) {
            $len = mb_strlen($token);
            if ($len < 3 && ! in_array($token, $shortAllow, true)) {
                continue;
            }
            if (in_array($token, $stopwords, true)) {
                continue;
            }
            $filtered[$token] = $token;
            if (count($filtered) >= 10) {
                break;
            }
        }

        return array_values($filtered);
    }

    /**
     * @return array<int, string>
     */
    private function extractLocationTokens(string $lokasi): array
    {
        $normalized = mb_strtolower(trim($lokasi));
        if ($normalized === '') {
            return [];
        }

        $tokens = [$normalized];
        foreach (config('lostfound.lokasi', []) as $official) {
            $officialLower = mb_strtolower((string) $official);
            if ($officialLower !== '' && str_contains($normalized, $officialLower)) {
                $tokens[] = $officialLower;
            }
        }

        return array_values(array_unique($tokens));
    }
}
