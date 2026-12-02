<?php

namespace App\Http\Requests;

use App\Services\ImageUploadService;
use Illuminate\Foundation\Http\FormRequest;

class StoreKlaimRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Halaman publik mahasiswa (tanpa login)
    }

    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'nim_pengklaim' => ['required', 'string', 'max:20', 'exists:mahasiswa,nim'],
            'deskripsi_ciri' => ['required', 'string', 'min:10', 'max:1000'],
            'foto_bukti' => ImageUploadService::validationRules(required: true),
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return [
            'nim_pengklaim' => 'NIM pengklaim',
            'deskripsi_ciri' => 'deskripsi ciri khusus',
            'foto_bukti' => 'foto bukti kepemilikan',
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'nim_pengklaim.required' => 'NIM pengklaim wajib diisi.',
            'nim_pengklaim.max' => 'NIM pengklaim maksimal 20 karakter.',
            'nim_pengklaim.exists' => 'NIM tidak terdaftar pada data mahasiswa FILKOM.',
            'deskripsi_ciri.required' => 'Deskripsi ciri khusus barang wajib diisi.',
            'deskripsi_ciri.min' => 'Deskripsi ciri khusus minimal 10 karakter agar mudah diverifikasi petugas.',
            'deskripsi_ciri.max' => 'Deskripsi ciri khusus maksimal 1000 karakter.',
            'foto_bukti.required' => 'Foto bukti kepemilikan wajib diunggah.',
            'foto_bukti.image' => 'Foto bukti harus berupa file gambar.',
            'foto_bukti.mimes' => 'Foto bukti harus berformat jpg, jpeg, png, webp, gif, atau bmp.',
            'foto_bukti.max' => 'Ukuran foto bukti maksimal 2 MB.',
        ];
    }
}
