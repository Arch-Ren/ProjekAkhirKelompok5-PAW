<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id_barang
 * @property int $id_penemu
 * @property string $foto_barang
 * @property string $deskripsi_singkat
 * @property string|null $ciri_khusus
 * @property string $lokasi_ditemukan
 * @property Carbon|null $waktu_ditemukan
 * @property string $status_barang
 * @property string|null $tindak_lanjut
 * @property Carbon|null $tanggal_tindak_lanjut
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $foto_url
 * @property-read Penemu|null $penemu
 * @property-read Collection<int, Klaim> $klaim
 */
class BarangTemuan extends Model
{
    use HasFactory;

    public const STATUS_TERSIMPAN = 'Tersimpan';

    public const STATUS_DIKEMBALIKAN = 'Dikembalikan';

    public const STATUS_TIDAK_DIKLAIM = 'Tidak Diklaim';

    public const STATUS = [
        self::STATUS_TERSIMPAN,
        self::STATUS_DIKEMBALIKAN,
        self::STATUS_TIDAK_DIKLAIM,
    ];

    protected $table = 'barang_temuan';

    protected $primaryKey = 'id_barang';

    protected $fillable = [
        'id_penemu',
        'foto_barang',
        'deskripsi_singkat',
        'ciri_khusus',
        'lokasi_ditemukan',
        'waktu_ditemukan',
        'status_barang',
        'tindak_lanjut',
        'tanggal_tindak_lanjut',
    ];

    protected $appends = ['foto_url'];

    protected function casts(): array
    {
        return [
            // Format ini cocok langsung dengan <input type="datetime-local">
            'waktu_ditemukan' => 'datetime:Y-m-d\TH:i',
            'tanggal_tindak_lanjut' => 'date:Y-m-d',
        ];
    }

    public function penemu(): BelongsTo
    {
        return $this->belongsTo(Penemu::class, 'id_penemu', 'id_penemu');
    }

    public function klaim(): HasMany
    {
        return $this->hasMany(Klaim::class, 'id_barang', 'id_barang');
    }

    protected function fotoUrl(): Attribute
    {
        return Attribute::get(fn() => '/storage/' . $this->foto_barang);
    }
}
