<?php

namespace App\Services;

use App\Models\AkunAdmin;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;

class AkunAdminService
{
    /**
     * Aturan validasi bersama untuk pembuatan akun admin baru
     * (dipakai oleh /register maupun /akun-admin).
     *
     * @return array<string, array<int, mixed>>
     */
    public static function creationRules(): array
    {
        return [
            'nama_admin' => ['required', 'string', 'max:100'],
            'username' => ['required', 'string', 'max:50', 'alpha_dash', 'unique:'.AkunAdmin::class.',username'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ];
    }

    /**
     * Pesan error validasi bahasa Indonesia bersama untuk pembuatan akun admin baru.
     *
     * @return array<string, string>
     */
    public static function creationMessages(): array
    {
        return [
            'nama_admin.required' => 'Nama admin wajib diisi.',
            'nama_admin.max' => 'Nama admin maksimal 100 karakter.',
            'username.required' => 'Username wajib diisi.',
            'username.max' => 'Username maksimal 50 karakter.',
            'username.alpha_dash' => 'Username hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah.',
            'username.unique' => 'Username sudah terdaftar.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
        ];
    }

    /**
     * Buat akun admin baru tanpa menimpa sesi admin yang sedang login.
     *
     * @param  array{nama_admin: string, username: string, password: string}  $data
     */
    public function create(array $data): AkunAdmin
    {
        $admin = AkunAdmin::create([
            'nama_admin' => trim($data['nama_admin']),
            'username' => trim($data['username']),
            'kata_sandi_terenkripsi' => Hash::make($data['password']),
        ]);

        event(new Registered($admin));

        return $admin;
    }

    /**
     * Perbarui data akun admin (kata sandi hanya diubah jika diisi).
     *
     * @param  array{nama_admin: string, username: string, password?: ?string}  $data
     */
    public function update(AkunAdmin $admin, array $data): AkunAdmin
    {
        $admin->nama_admin = trim($data['nama_admin']);
        $admin->username = trim($data['username']);

        if (! empty($data['password'])) {
            $admin->kata_sandi_terenkripsi = Hash::make($data['password']);
        }

        $admin->save();

        return $admin;
    }

    /**
     * Hapus akun admin secara atomik dengan aturan bisnis:
     * 1. Admin tidak boleh menghapus akunnya sendiri.
     * 2. Akun admin terakhir tidak boleh dihapus.
     *
     * Mengembalikan null jika berhasil, atau pesan error bahasa Indonesia jika ditolak.
     */
    public function delete(AkunAdmin $target, ?AkunAdmin $actor): ?string
    {
        if ($actor !== null && (int) $target->id_admin === (int) $actor->id_admin) {
            return 'Anda tidak dapat menghapus akun Anda sendiri.';
        }

        return DB::transaction(function () use ($target): ?string {
            $totalAdmin = AkunAdmin::query()
                ->lockForUpdate()
                ->count();

            if ($totalAdmin <= 1) {
                return 'Akun admin terakhir tidak dapat dihapus.';
            }

            $target->delete();

            return null;
        });
    }
}
