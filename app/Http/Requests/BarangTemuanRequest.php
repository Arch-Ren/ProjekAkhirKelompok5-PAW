<?php

namespace App\Http\Requests;

use App\Models\BarangTemuan;
use App\Models\Penemu;
use App\Services\ImageUploadService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BarangTemuanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // akses sudah dibatasi middleware 'auth' pada route
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $isCreate = $this->isMethod('post');

        return [
            'foto_barang' => ImageUploadService::validationRules(required: $isCreate),
            'deskripsi_singkat' => ['required', 'string', 'max:500'],
            'kategori' => ['nullable', 'string', Rule::in(['Elektronik', 'Dompet/Kartu', 'Dokumen', 'Kunci', 'Aksesoris', 'Lainnya'])],
            'ciri_khusus' => ['nullable', 'string', 'max:1000'],
            'lokasi_ditemukan' => ['required', 'string', 'max:150'],
            'waktu_ditemukan' => ['required', 'date', 'before_or_equal:now'],
            'nama_penemu' => ['required', 'string', 'max:100'],
            'status_penemu' => ['required', Rule::in(Penemu::STATUS)],
            // NIM hanya relevan jika penemu adalah mahasiswa; harus terdaftar di tabel mahasiswa.
            'nim' => ['exclude_unless:status_penemu,Mahasiswa', 'nullable', 'string', 'max:20', 'exists:mahasiswa,nim'],
            // Barang baru selalu "Tersimpan"; status hanya bisa diubah saat edit.
            'status_barang' => $isCreate
                ? ['nullable']
                : ['required', Rule::in(BarangTemuan::STATUS)],
            'tindak_lanjut' => ['nullable', 'string', 'max:255'],
            'tanggal_tindak_lanjut' => ['nullable', 'date', 'required_with:tindak_lanjut'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'foto_barang' => 'foto barang',
            'deskripsi_singkat' => 'deskripsi singkat',
            'ciri_khusus' => 'ciri khusus',
            'lokasi_ditemukan' => 'lokasi ditemukan',
            'waktu_ditemukan' => 'waktu ditemukan',
            'nama_penemu' => 'nama penemu',
            'status_penemu' => 'status penemu',
            'nim' => 'NIM penemu',
            'status_barang' => 'status barang',
            'tindak_lanjut' => 'tindak lanjut',
            'tanggal_tindak_lanjut' => 'tanggal tindak lanjut',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'required_with' => ':attribute wajib diisi jika tindak lanjut diisi.',
            'max.string' => ':attribute maksimal :max karakter.',
            'max.file' => ':attribute maksimal :max KB.',
            'image' => ':attribute harus berupa gambar.',
            'mimes' => ':attribute harus berformat jpg, jpeg, png, webp, gif, atau bmp.',
            'in' => ':attribute yang dipilih tidak valid.',
            'date' => ':attribute bukan tanggal yang valid.',
            'nim.exists' => 'NIM tidak terdaftar pada data mahasiswa.',
            'waktu_ditemukan.before_or_equal' => 'Waktu ditemukan tidak boleh di masa depan.',
        ];
    }
}
