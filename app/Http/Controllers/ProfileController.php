<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Services\AkunAdminService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private readonly AkunAdminService $akunAdminService,
    ) {}

    /**
     * Tampilkan halaman profil admin.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Perbarui informasi profil admin yang sedang login.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return Redirect::route('profile.edit')
            ->with('success', 'Profil berhasil diperbarui.');
    }

    /**
     * Tolak penghapusan akun sendiri lewat halaman profil agar konsisten dengan
     * aturan bisnis: admin tidak boleh menghapus dirinya sendiri maupun admin terakhir.
     * Route tetap dipertahankan sementara agar komponen UI bawaan tidak error.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();
        $error = $user
            ? ($this->akunAdminService->delete($user, $user) ?? 'Akun admin tidak dapat dihapus melalui halaman profil.')
            : 'Akun admin tidak dapat dihapus melalui halaman profil.';

        return Redirect::route('profile.edit')
            ->withErrors(['password' => $error])
            ->with('error', $error);
    }
}
