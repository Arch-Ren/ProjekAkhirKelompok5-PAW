<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Mahasiswa extends Model
{
    protected $table = 'mahasiswa';

    protected $primaryKey = 'nim';

    public $incrementing = false;

    protected $keyType = 'string';

    /** @var list<string> */
    protected $fillable = [
        'nim',
        'nama',
        'email',
        'prodi',
    ];

    public function penemu(): HasMany
    {
        return $this->hasMany(Penemu::class, 'nim', 'nim');
    }

    public function klaim(): HasMany
    {
        return $this->hasMany(Klaim::class, 'nim_pengklaim', 'nim');
    }

    public function serahTerima(): HasMany
    {
        return $this->hasMany(SerahTerima::class, 'nim_pengambil', 'nim');
    }
}
