<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Penemu extends Model
{
    use HasFactory;

    public const STATUS = ['Cleaning Service', 'Mahasiswa'];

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
