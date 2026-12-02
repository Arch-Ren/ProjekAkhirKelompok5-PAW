<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id_penemu
 * @property string|null $nim
 * @property string $nama_penemu
 * @property string $status_penemu
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Mahasiswa|null $mahasiswa
 * @property-read Collection<int, BarangTemuan> $barangTemuan
 */
class Penemu extends Model
{
    use HasFactory;

    public const STATUS_CLEANING_SERVICE = 'Cleaning Service';

    public const STATUS_MAHASISWA = 'Mahasiswa';

    public const STATUS = [
        self::STATUS_CLEANING_SERVICE,
        self::STATUS_MAHASISWA,
    ];

    protected $table = 'penemu';

    protected $primaryKey = 'id_penemu';

    protected $fillable = ['nim', 'nama_penemu', 'status_penemu'];

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'nim', 'nim');
    }

    public function barangTemuan(): HasMany
    {
        return $this->hasMany(BarangTemuan::class, 'id_penemu', 'id_penemu');
    }
}
