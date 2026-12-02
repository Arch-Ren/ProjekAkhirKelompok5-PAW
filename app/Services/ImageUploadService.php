<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\File\UploadedFile as SymfonyUploadedFile;
use Throwable;

class ImageUploadService
{
    /** @var array<int, string> */
    private static array $tempFiles = [];

    private static bool $shutdownRegistered = false;

    private static bool $missingDriverLogged = false;

    /**
     * Aturan validasi gambar terpusat untuk seluruh FormRequest.
     *
     * @return array<int, string>
     */
    public static function validationRules(bool $required = true): array
    {
        $mimes = config('lostfound.image.allowed_mimes', ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp']);
        $maxKb = (int) config('lostfound.image.max_kb', 2048);

        return [
            $required ? 'required' : 'nullable',
            'image',
            'mimes:'.implode(',', $mimes),
            'max:'.$maxKb,
        ];
    }

    /**
     * Mengonversi UploadedFile gambar menjadi format WebP teroptimasi.
     * - File non-gambar atau tidak valid dikembalikan apa adanya agar ditangani validasi Laravel.
     * - File yang sudah WebP dan dimensinya aman tidak di-encode ulang.
     * - Mendukung Imagick maupun GD (auto-orient EXIF, transparansi PNG/GIF, resize proporsional).
     */
    public function convertToWebp(
        SymfonyUploadedFile $file,
        ?int $quality = null,
        ?int $maxDimension = null,
    ): UploadedFile {
        if (! $file->isValid()) {
            return $this->toLaravelUploadedFile($file);
        }

        $file = $this->toLaravelUploadedFile($file);

        $realPath = $file->getRealPath();
        if (! $realPath || ! is_file($realPath)) {
            return $file;
        }

        $maxInputBytes = (int) config('lostfound.image.max_input_kb', 10240) * 1024;
        if (($file->getSize() ?: 0) > $maxInputBytes) {
            return $file;
        }

        $mime = $this->detectMimeType($file);
        $supportedMimes = config('lostfound.image.convert_mimes', [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/bmp',
            'image/x-ms-bmp',
            'image/webp',
            'image/avif',
        ]);

        if (! in_array($mime, $supportedMimes, true)) {
            return $file;
        }

        $quality = max(1, min(100, $quality ?? (int) config('lostfound.image.quality', 82)));
        $maxDimension = max(100, $maxDimension ?? (int) config('lostfound.image.max_dimension', 1600));

        // Jika sudah WebP dan dimensinya tidak melebihi batas, hindari re-encode berulang.
        if ($mime === 'image/webp') {
            $dimensions = @getimagesize($realPath);
            $withinBounds = $dimensions === false || max((int) $dimensions[0], (int) $dimensions[1]) <= $maxDimension;

            if ($withinBounds) {
                return $file;
            }
        }

        $tmpPath = $this->createTempWebpPath();

        $converted = $this->convertWithImagick($realPath, $tmpPath, $quality, $maxDimension)
            || $this->convertWithGd($realPath, $mime, $tmpPath, $quality, $maxDimension);

        if (! $converted || ! is_file($tmpPath) || (filesize($tmpPath) ?: 0) <= 0) {
            if (is_file($tmpPath)) {
                @unlink($tmpPath);
            }

            if (! $this->hasServerImageDriver() && ! self::$missingDriverLogged) {
                self::$missingDriverLogged = true;
                Log::warning('Auto-konversi WebP di sisi server dilewati karena ekstensi PHP GD/Imagick belum aktif. Aktifkan extension=gd di php.ini.');
            }

            return $file;
        }

        $this->trackTempFile($tmpPath);

        return new UploadedFile(
            path: $tmpPath,
            originalName: $this->toWebpFilename($file->getClientOriginalName()),
            mimeType: 'image/webp',
            error: UPLOAD_ERR_OK,
            test: true,
        );
    }

    /**
     * Simpan gambar terpusat dalam format WebP ke storage disk yang dikonfigurasi.
     * Opsional menghapus file lama setelah file baru berhasil disimpan.
     */
    public function storeAsWebp(
        SymfonyUploadedFile $file,
        string $directory,
        ?string $disk = null,
        ?string $oldPath = null,
    ): string {
        $disk = $disk ?? (string) config('lostfound.image.disk', 'public');
        $prepared = $this->convertToWebp($file);

        $extension = $this->detectMimeType($prepared) === 'image/webp'
            ? 'webp'
            : ($prepared->guessExtension() ?: $prepared->getClientOriginalExtension() ?: 'webp');

        $filename = Str::uuid()->toString().'.'.$extension;
        $storedPath = Storage::disk($disk)->putFileAs(
            trim($directory, '/'),
            $prepared,
            $filename,
        );

        if (! is_string($storedPath) || $storedPath === '') {
            throw new \RuntimeException('Gagal menyimpan file gambar ke storage.');
        }

        if ($oldPath && $oldPath !== $storedPath) {
            $this->delete($oldPath, $disk);
        }

        return $storedPath;
    }

    /**
     * Hapus file gambar lama dari storage secara aman.
     */
    public function delete(?string $path, ?string $disk = null): void
    {
        if (! $path) {
            return;
        }

        $disk = $disk ?? (string) config('lostfound.image.disk', 'public');

        if (Storage::disk($disk)->exists($path)) {
            Storage::disk($disk)->delete($path);
        }
    }

    /**
     * Cek apakah server PHP memiliki driver untuk konversi WebP (Imagick atau GD).
     */
    public function hasServerImageDriver(): bool
    {
        if (class_exists(\Imagick::class)) {
            try {
                if (in_array('WEBP', \Imagick::queryFormats('WEBP'), true)) {
                    return true;
                }
            } catch (Throwable) {
                // Lanjut periksa GD.
            }
        }

        return extension_loaded('gd') && function_exists('imagewebp');
    }

    /**
     * Bersihkan sisa file temporer hasil konversi di akhir request.
     */
    public static function cleanupTempFiles(): void
    {
        foreach (self::$tempFiles as $path) {
            if (is_file($path)) {
                @unlink($path);
            }
        }

        self::$tempFiles = [];
    }

    private function convertWithImagick(
        string $sourcePath,
        string $targetPath,
        int $quality,
        int $maxDimension,
    ): bool {
        if (! class_exists(\Imagick::class)) {
            return false;
        }

        try {
            if (! in_array('WEBP', \Imagick::queryFormats('WEBP'), true)) {
                return false;
            }

            $imagick = new \Imagick();
            $imagick->readImage($sourcePath.'[0]');

            if (method_exists($imagick, 'autoOrient')) {
                $imagick->autoOrient();
            }

            $width = $imagick->getImageWidth();
            $height = $imagick->getImageHeight();

            if ($width > $maxDimension || $height > $maxDimension) {
                $imagick->thumbnailImage($maxDimension, $maxDimension, true);
            }

            $imagick->stripImage();
            $imagick->setImageFormat('webp');
            $imagick->setImageCompressionQuality($quality);
            $written = $imagick->writeImage($targetPath);
            $imagick->clear();
            $imagick->destroy();

            return (bool) $written;
        } catch (Throwable) {
            return false;
        }
    }

    private function convertWithGd(
        string $sourcePath,
        string $mime,
        string $targetPath,
        int $quality,
        int $maxDimension,
    ): bool {
        if (! extension_loaded('gd') || ! function_exists('imagewebp')) {
            return false;
        }

        $image = $this->createGdImage($sourcePath, $mime);
        if (! $image) {
            return false;
        }

        $image = $this->applyGdExifOrientation($image, $sourcePath, $mime);

        if (! imageistruecolor($image)) {
            imagepalettetotruecolor($image);
        }

        imagealphablending($image, false);
        imagesavealpha($image, true);

        $width = imagesx($image);
        $height = imagesy($image);

        if ($width <= 0 || $height <= 0) {
            return false;
        }

        $target = $image;

        if ($width > $maxDimension || $height > $maxDimension) {
            $scale = min($maxDimension / $width, $maxDimension / $height);
            $newWidth = max(1, (int) round($width * $scale));
            $newHeight = max(1, (int) round($height * $scale));

            $resized = imagecreatetruecolor($newWidth, $newHeight);
            if ($resized) {
                imagealphablending($resized, false);
                imagesavealpha($resized, true);
                $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
                imagefilledrectangle($resized, 0, 0, $newWidth, $newHeight, $transparent);

                imagecopyresampled(
                    $resized,
                    $image,
                    0,
                    0,
                    0,
                    0,
                    $newWidth,
                    $newHeight,
                    $width,
                    $height,
                );

                $target = $resized;
            }
        }

        return @imagewebp($target, $targetPath, $quality);
    }

    private function createGdImage(string $sourcePath, string $mime): \GdImage|false
    {
        $image = match ($mime) {
            'image/jpeg' => function_exists('imagecreatefromjpeg') ? @imagecreatefromjpeg($sourcePath) : false,
            'image/png' => function_exists('imagecreatefrompng') ? @imagecreatefrompng($sourcePath) : false,
            'image/gif' => function_exists('imagecreatefromgif') ? @imagecreatefromgif($sourcePath) : false,
            'image/bmp', 'image/x-ms-bmp' => function_exists('imagecreatefrombmp') ? @imagecreatefrombmp($sourcePath) : false,
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($sourcePath) : false,
            'image/avif' => function_exists('imagecreatefromavif') ? @imagecreatefromavif($sourcePath) : false,
            default => false,
        };

        if ($image instanceof \GdImage) {
            return $image;
        }

        $raw = @file_get_contents($sourcePath);
        if ($raw === false) {
            return false;
        }

        return @imagecreatefromstring($raw);
    }

    private function applyGdExifOrientation(\GdImage $image, string $sourcePath, string $mime): \GdImage
    {
        if ($mime !== 'image/jpeg' || ! function_exists('exif_read_data') || ! function_exists('imagerotate')) {
            return $image;
        }

        $exif = @exif_read_data($sourcePath);
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        $angle = match ($orientation) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $image;
        }

        $rotated = @imagerotate($image, $angle, 0);

        return $rotated instanceof \GdImage ? $rotated : $image;
    }

    private function toLaravelUploadedFile(SymfonyUploadedFile $file): UploadedFile
    {
        if ($file instanceof UploadedFile) {
            return $file;
        }

        $isTestMode = $file->isValid() && ! is_uploaded_file($file->getPathname());

        return UploadedFile::createFromBase($file, $isTestMode);
    }

    private function detectMimeType(UploadedFile $file): string
    {
        $realPath = $file->getRealPath();

        if ($realPath && is_file($realPath) && class_exists(\finfo::class)) {
            $finfo = new \finfo(FILEINFO_MIME_TYPE);
            $detected = @$finfo->file($realPath);
            if (is_string($detected) && $detected !== '') {
                return strtolower($detected);
            }
        }

        try {
            $mime = $file->getMimeType();
            if (is_string($mime) && $mime !== '') {
                return strtolower($mime);
            }
        } catch (Throwable) {
            // Fallback ke MIME klien jika guesser gagal membaca ACL file.
        }

        return strtolower((string) $file->getClientMimeType());
    }

    private function createTempWebpPath(): string
    {
        $dir = storage_path('app/private/webp-tmp');

        if (! is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        if (! is_dir($dir)) {
            $dir = sys_get_temp_dir();
        }

        return rtrim($dir, DIRECTORY_SEPARATOR)
            .DIRECTORY_SEPARATOR
            .'lf_webp_'.Str::uuid()->toString().'.webp';
    }

    private function toWebpFilename(string $originalName): string
    {
        $baseName = pathinfo($originalName, PATHINFO_FILENAME);
        $clean = trim(preg_replace('/[^A-Za-z0-9._-]+/', '-', $baseName) ?? '', '-');

        return ($clean !== '' ? $clean : 'image').'.webp';
    }

    private function trackTempFile(string $path): void
    {
        self::$tempFiles[] = $path;

        if (! self::$shutdownRegistered) {
            self::$shutdownRegistered = true;
            register_shutdown_function([self::class, 'cleanupTempFiles']);
        }
    }
}
