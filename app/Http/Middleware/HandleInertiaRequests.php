<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id_admin' => $request->user()->id_admin,
                    'username' => $request->user()->username,
                    'nama_admin' => $request->user()->nama_admin,
                    'name' => $request->user()->nama_admin,
                    'email' => $request->user()->username,
                ] : null,
            ],
            'flash' => [
                'success' => fn() => $request->session()->get('success'),
                'error' => fn() => $request->session()->get('error'),
                'bukti_penyerahan' => fn() => $request->session()->get('bukti_penyerahan'),
                'bukti_serah_terima' => fn() => $request->session()->get('bukti_serah_terima'),
            ],
            'imageConfig' => [
                'quality' => (int) config('lostfound.image.quality', 82),
                'max_dimension' => (int) config('lostfound.image.max_dimension', 1600),
                'max_kb' => (int) config('lostfound.image.max_kb', 2048),
            ],
        ];
    }
}
