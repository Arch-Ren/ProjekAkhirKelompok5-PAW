/**
 * Utilitas terpusat untuk konversi otomatis gambar ke format WebP di browser
 * sebelum dikirim ke server Laravel (juga didukung fallback/konversi server-side).
 */

export function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return '0 B';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${Math.round(bytes / 1024)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

function toWebpFilename(originalName = 'gambar') {
    const base = originalName.replace(/\.[^/.]+$/, '');
    const clean = base.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
    return `${clean || 'gambar'}.webp`;
}

function normalizeQuality(quality) {
    if (!Number.isFinite(quality)) {
        return 0.82;
    }

    const normalized = quality > 1 ? quality / 100 : quality;
    return Math.min(1, Math.max(0.1, normalized));
}

function loadImageElement(file) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };

        img.onerror = (err) => {
            URL.revokeObjectURL(objectUrl);
            reject(err);
        };

        img.src = objectUrl;
    });
}

function canvasToWebpBlob(canvas, quality) {
    return new Promise((resolve) => {
        if (typeof canvas.toBlob !== 'function') {
            resolve(null);
            return;
        }

        canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
    });
}

/**
 * Mengonversi file gambar apa pun (JPG, PNG, GIF, BMP, WebP, dll.) ke File WebP
 * secara otomatis sambil meresize proporsional jika melebihi maxDimension.
 */
export async function convertImageToWebp(
    file,
    { quality = 82, maxDimension = 1600 } = {},
) {
    if (!(file instanceof File)) {
        return {
            file: null,
            originalSize: 0,
            convertedSize: 0,
            wasConverted: false,
            resized: false,
            width: null,
            height: null,
        };
    }

    const originalSize = file.size;

    if (!file.type || !file.type.startsWith('image/')) {
        return {
            file,
            originalSize,
            convertedSize: originalSize,
            wasConverted: false,
            resized: false,
            width: null,
            height: null,
        };
    }

    let source = null;
    let closeBitmap = false;

    try {
        if (typeof createImageBitmap === 'function') {
            source = await createImageBitmap(file);
            closeBitmap = true;
        } else {
            source = await loadImageElement(file);
        }

        const srcWidth = source.width || source.naturalWidth || 0;
        const srcHeight = source.height || source.naturalHeight || 0;

        if (srcWidth <= 0 || srcHeight <= 0) {
            return {
                file,
                originalSize,
                convertedSize: originalSize,
                wasConverted: false,
                resized: false,
                width: null,
                height: null,
            };
        }

        const maxDim = Math.max(100, Number(maxDimension) || 1600);
        const scale =
            srcWidth > maxDim || srcHeight > maxDim
                ? Math.min(maxDim / srcWidth, maxDim / srcHeight)
                : 1;

        const targetWidth = Math.max(1, Math.round(srcWidth * scale));
        const targetHeight = Math.max(1, Math.round(srcHeight * scale));
        const resized = scale < 1;

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return {
                file,
                originalSize,
                convertedSize: originalSize,
                wasConverted: false,
                resized: false,
                width: srcWidth,
                height: srcHeight,
            };
        }

        ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

        const blob = await canvasToWebpBlob(canvas, normalizeQuality(quality));

        // Pastikan browser benar-benar menghasilkan image/webp (bukan fallback PNG).
        if (!blob || blob.type !== 'image/webp' || blob.size === 0) {
            return {
                file,
                originalSize,
                convertedSize: originalSize,
                wasConverted: false,
                resized: false,
                width: srcWidth,
                height: srcHeight,
            };
        }

        // Jika input sudah WebP tanpa resize dan ukuran hasil tidak lebih kecil, pakai file asli.
        if (
            file.type === 'image/webp' &&
            !resized &&
            blob.size >= originalSize
        ) {
            return {
                file,
                originalSize,
                convertedSize: originalSize,
                wasConverted: false,
                resized: false,
                width: srcWidth,
                height: srcHeight,
            };
        }

        const webpFile = new File([blob], toWebpFilename(file.name), {
            type: 'image/webp',
            lastModified: Date.now(),
        });

        return {
            file: webpFile,
            originalSize,
            convertedSize: webpFile.size,
            wasConverted: true,
            resized,
            width: targetWidth,
            height: targetHeight,
        };
    } catch {
        // Fallback aman: kirim file asli agar diproses server / validasi Laravel.
        return {
            file,
            originalSize,
            convertedSize: originalSize,
            wasConverted: false,
            resized: false,
            width: null,
            height: null,
        };
    } finally {
        if (closeBitmap && source && typeof source.close === 'function') {
            source.close();
        }
    }
}
