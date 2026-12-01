<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

class Klaim extends Model
{
    public const STATUS_DIAJUKAN = 'Diajukan';

    public const STATUS_DISETUJUI = 'Disetujui';

    public const STATUS_DITOLAK = 'Ditolak';

    public const STATUS_DIKEMBALIKAN = 'Dikembalikan';

    protected $table = 'klaim';

    protected $primaryKey = 'id_klaim';

    /** @var list<string> */
    protected $fillable = [
        'id_barang',
        'kode_klaim',
        'nim_pengklaim',
        'deskripsi_ciri',
        'foto_bukti',
        'tanggal_klaim',
        'status_klaim',
        'alasan_penolakan',
    ];

    /** @return array<string, string> */
    public static function statusOptions(): array
    {
        return [
            'DIAJUKAN' => self::STATUS_DIAJUKAN,
            'DISETUJUI' => self::STATUS_DISETUJUI,
            'DITOLAK' => self::STATUS_DITOLAK,
            'DIKEMBALIKAN' => self::STATUS_DIKEMBALIKAN,
        ];
    }

    /** @return list<string> */
    public static function allStatuses(): array
    {
        return [
            self::STATUS_DIAJUKAN,
            self::STATUS_DISETUJUI,
            self::STATUS_DITOLAK,
            self::STATUS_DIKEMBALIKAN,
        ];
    }

    /**
     * Hasilkan kode klaim unik berformat KLM-XXXXXX.
     */
    public static function generateKodeKlaim(): string
    {
        do {
            $kode = 'KLM-' . strtoupper(Str::random(6));
        } while (self::query()->where('kode_klaim', $kode)->exists());

        return $kode;
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'tanggal_klaim' => 'date:Y-m-d',
        ];
    }

    /**
     * Barang temuan yang diklaim.
     */
    public function barangTemuan(): BelongsTo
    {
        return $this->belongsTo(BarangTemuan::class, 'id_barang', 'id_barang');
    }

    /**
     * Mahasiswa pengklaim (berdasarkan NIM dari tabel mahasiswa).
     */
    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'nim_pengklaim', 'nim');
    }

    /**
     * Catatan serah terima yang terkait dengan klaim ini (maksimal satu).
     */
    public function serahTerima(): HasOne
    {
        return $this->hasOne(SerahTerima::class, 'id_klaim', 'id_klaim');
    }
}
