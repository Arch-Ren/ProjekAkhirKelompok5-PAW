<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id_serah_terima
 * @property int $id_klaim
 * @property string $nim_pengambil
 * @property string $metode_validasi
 * @property Carbon|null $waktu_serah_terima
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Klaim|null $klaim
 * @property-read Mahasiswa|null $mahasiswa
 */
class SerahTerima extends Model
{
    /**
     * Nama tabel (snake_case tunggal bahasa Indonesia).
     */
    protected $table = 'serah_terima';

    /**
     * Primary key tabel serah_terima.
     */
    protected $primaryKey = 'id_serah_terima';

    // ── Konstanta metode validasi (sesuai skema final PDF) ────
    public const METODE_QR_FORM = 'Scan QR';
    public const METODE_KTM     = 'Scan KTM';

    public const METODE_OPTIONS = [
        self::METODE_QR_FORM,
        self::METODE_KTM,
    ];

    /**
     * Normalisasi nilai metode validasi (menerima slug lama qr_form/ktm
     * maupun nilai standar Scan QR/Scan KTM).
     */
    public static function normalizeMetode(string $metode): string
    {
        return match (trim($metode)) {
            'qr_form', self::METODE_QR_FORM => self::METODE_QR_FORM,
            'ktm', self::METODE_KTM => self::METODE_KTM,
            default => trim($metode),
        };
    }

    // ── Mass assignment ───────────────────────────────────────
    protected $fillable = [
        'id_klaim',
        'nim_pengambil',
        'metode_validasi',
        'waktu_serah_terima',
    ];

    // ── Casts ─────────────────────────────────────────────────
    protected function casts(): array
    {
        return [
            'waktu_serah_terima' => 'datetime:Y-m-d\TH:i:sP',
        ];
    }

    // ── Relasi ────────────────────────────────────────────────

    /**
     * Klaim yang terkait dengan serah terima ini.
     */
    public function klaim(): BelongsTo
    {
        return $this->belongsTo(Klaim::class, 'id_klaim', 'id_klaim');
    }

    /**
     * Data mahasiswa pengambil barang (relasi ke tabel mahasiswa).
     */
    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'nim_pengambil', 'nim');
    }
}
