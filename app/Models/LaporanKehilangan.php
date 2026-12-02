<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id_laporan
 * @property string $nama_pelapor
 * @property string $kontak_pelapor
 * @property string $deskripsi_barang_hilang
 * @property string $perkiraan_lokasi
 * @property Carbon|null $perkiraan_waktu
 * @property Carbon|null $tanggal_lapor
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'nama_pelapor',
    'kontak_pelapor',
    'deskripsi_barang_hilang',
    'perkiraan_lokasi',
    'perkiraan_waktu',
    'tanggal_lapor',
])]
class LaporanKehilangan extends Model
{
    protected $table = 'laporan_kehilangan';

    protected $primaryKey = 'id_laporan';

    protected function casts(): array
    {
        return [
            'perkiraan_waktu' => 'datetime:Y-m-d\TH:i:sP',
            'tanggal_lapor' => 'date:Y-m-d',
        ];
    }
}
