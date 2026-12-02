<?php

namespace App\Http\Middleware;

use App\Services\ImageUploadService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\File\UploadedFile as SymfonyUploadedFile;
use Symfony\Component\HttpFoundation\Response;

class ConvertUploadedImagesToWebp
{
    public function __construct(
        private readonly ImageUploadService $imageUploadService,
    ) {}

    /**
     * Otomatis mengonversi seluruh file gambar yang diunggah pada request
     * mana pun menjadi format WebP sebelum diproses controller/validasi.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->files->count() > 0) {
            $converted = $this->convertRecursive($request->files->all());
            $request->files->replace($converted);
        }

        return $next($request);
    }

    /**
     * Bersihkan file sementara hasil konversi setelah respons dikirim.
     */
    public function terminate(Request $request, Response $response): void
    {
        ImageUploadService::cleanupTempFiles();
    }

    /**
     * @param  array<int|string, mixed>  $files
     * @return array<int|string, mixed>
     */
    private function convertRecursive(array $files): array
    {
        foreach ($files as $key => $item) {
            if ($item instanceof SymfonyUploadedFile) {
                $files[$key] = $this->imageUploadService->convertToWebp($item);
            } elseif (is_array($item)) {
                $files[$key] = $this->convertRecursive($item);
            }
        }

        return $files;
    }
}
