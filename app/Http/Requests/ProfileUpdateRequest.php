<?php

namespace App\Http\Requests;

use App\Models\AkunAdmin;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nama_admin' => ['required', 'string', 'max:100'],
            'username' => [
                'required',
                'string',
                'max:50',
                'alpha_dash',
                // username boleh sama dengan miliknya sendiri, tapi tidak dengan admin lain
                Rule::unique(AkunAdmin::class, 'username')->ignore($this->user()->id_admin, 'id_admin'),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'string' => ':attribute harus berupa teks.',
            'max' => ':attribute maksimal :max karakter.',
            'alpha_dash' => ':attribute hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah.',
            'unique' => ':attribute sudah dipakai admin lain.',
        ];
    }

    public function attributes(): array
    {
        return [
            'nama_admin' => 'Nama admin',
            'username' => 'Username',
        ];
    }
}
