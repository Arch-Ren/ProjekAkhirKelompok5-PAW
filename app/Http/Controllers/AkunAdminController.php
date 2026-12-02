<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAkunAdminRequest;
use App\Http\Requests\UpdateAkunAdminRequest;
use App\Models\AkunAdmin;
use App\Services\AkunAdminService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class AkunAdminController extends Controller
{
    public function __construct(
        private readonly AkunAdminService $akunAdminService,
    ) {}

    /**
     * Tampilkan daftar akun admin.
     */
    public function index(): Response
    {
        $admins = AkunAdmin::orderBy('nama_admin')
            ->get(['id_admin', 'nama_admin', 'username', 'created_at']);

        return Inertia::render('AkunAdmin/Index', [
            'admins' => $admins,
        ]);
    }

    /**
     * Tampilkan form tambah admin baru.
     */
    public function create(): Response
    {
        return Inertia::render('AkunAdmin/Create');
    }

    /**
     * Simpan admin baru melalui logika bersama dengan halaman /register.
     */
    public function store(StoreAkunAdminRequest $request): RedirectResponse
    {
        $this->akunAdminService->create($request->validated());

        return Redirect::route('akun-admin.index')
            ->with('success', 'Akun admin berhasil ditambahkan.');
    }

    /**
     * Tampilkan form edit admin.
     */
    public function edit(AkunAdmin $akun_admin): Response
    {
        return Inertia::render('AkunAdmin/Edit', [
            'admin' => $akun_admin->only('id_admin', 'nama_admin', 'username'),
        ]);
    }

    /**
     * Perbarui data admin.
     */
    public function update(UpdateAkunAdminRequest $request, AkunAdmin $akun_admin): RedirectResponse
    {
        $this->akunAdminService->update($akun_admin, $request->validated());

        return Redirect::route('akun-admin.index')
            ->with('success', 'Akun admin berhasil diperbarui.');
    }

    /**
     * Hapus akun admin dengan proteksi tidak boleh menghapus diri sendiri atau admin terakhir.
     */
    public function destroy(Request $request, AkunAdmin $akun_admin): RedirectResponse
    {
        $error = $this->akunAdminService->delete($akun_admin, $request->user());

        if ($error !== null) {
            return Redirect::route('akun-admin.index')
                ->withErrors(['delete' => $error])
                ->with('error', $error);
        }

        return Redirect::route('akun-admin.index')
            ->with('success', 'Akun admin berhasil dihapus.');
    }
}
