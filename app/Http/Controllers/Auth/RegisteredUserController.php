<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterAdminRequest;
use App\Services\AkunAdminService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function __construct(
        private readonly AkunAdminService $akunAdminService,
    ) {}

    /**
     * Tampilkan halaman pendaftaran akun admin baru (khusus admin yang sudah login).
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /** Simpan akun admin baru tanpa menimpa sesi admin yang sedang login. */
    public function store(RegisterAdminRequest $request): RedirectResponse
    {
        $this->akunAdminService->create($request->validated());

        return redirect(route('register', absolute: false))
            ->with('success', 'Akun admin berhasil didaftarkan.');
    }
}
