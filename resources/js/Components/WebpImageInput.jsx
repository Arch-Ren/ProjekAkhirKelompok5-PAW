import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { convertImageToWebp, formatFileSize } from '@/utils/imageWebp';

/**
 * Komponen input upload gambar terpusat dengan konversi otomatis ke WebP.
 * Dapat dipakai di seluruh form upload gambar aplikasi (barang temuan, klaim, dll.).
 */
export default function WebpImageInput({
    id,
    name,
    label,
    required = false,
    error = '',
    helperText = '',
    onChange,
    onConvertingChange,
    currentUrl = null,
    currentPath = null,
    currentAlt = 'Foto saat ini',
    currentLabel = 'Foto Saat Ini',
    previewLabel = 'Pratinjau WebP',
}) {
    const { imageConfig } = usePage().props;
    const quality = imageConfig?.quality ?? 82;
    const maxDimension = imageConfig?.max_dimension ?? 1600;
    const maxKb = imageConfig?.max_kb ?? 2048;

    const inputRef = useRef(null);
    const requestIdRef = useRef(0);

    const [converting, setConverting] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [meta, setMeta] = useState(null);
    const [currentPhotoError, setCurrentPhotoError] = useState(false);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const updateConverting = (value) => {
        setConverting(value);
        if (typeof onConvertingChange === 'function') {
            onConvertingChange(value);
        }
    };

    const clearSelection = () => {
        requestIdRef.current += 1;
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        setMeta(null);
        updateConverting(false);

        if (inputRef.current) {
            inputRef.current.value = '';
        }

        if (typeof onChange === 'function') {
            onChange(null);
        }
    };

    const handleFileChange = async (e) => {
        const selected = e.target.files?.[0] ?? null;
        const currentRequestId = requestIdRef.current + 1;
        requestIdRef.current = currentRequestId;

        if (!selected) {
            clearSelection();
            return;
        }

        updateConverting(true);

        const result = await convertImageToWebp(selected, {
            quality,
            maxDimension,
        });

        // Abaikan jika pengguna sudah memilih file lain saat konversi berlangsung.
        if (requestIdRef.current !== currentRequestId) {
            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        const nextFile = result.file;
        const nextPreview =
            nextFile && nextFile.type?.startsWith('image/')
                ? URL.createObjectURL(nextFile)
                : null;

        setPreviewUrl(nextPreview);
        setMeta({
            name: nextFile?.name ?? selected.name,
            type: nextFile?.type ?? selected.type,
            originalSize: result.originalSize,
            convertedSize: result.convertedSize,
            wasConverted: result.wasConverted,
            resized: result.resized,
            width: result.width,
            height: result.height,
        });
        updateConverting(false);

        if (typeof onChange === 'function') {
            onChange(nextFile);
        }
    };

    const savedPercent =
        meta && meta.originalSize > 0 && meta.convertedSize < meta.originalSize
            ? Math.round(
                  ((meta.originalSize - meta.convertedSize) /
                      meta.originalSize) *
                      100,
              )
            : 0;

    const showCurrentCard = Boolean(currentUrl || currentPath);
    const maxMbLabel =
        maxKb >= 1024
            ? `${(maxKb / 1024).toFixed(maxKb % 1024 === 0 ? 0 : 1)} MB`
            : `${maxKb} KB`;

    return (
        <div>
            {label && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <InputLabel
                        htmlFor={id}
                        value={label}
                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                    />
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]">
                        Auto WebP
                    </span>
                </div>
            )}

            <input
                ref={inputRef}
                id={id}
                type="file"
                name={name}
                accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*"
                onChange={handleFileChange}
                required={required}
                className="mt-1.5 block w-full cursor-pointer rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3 py-2 text-sm text-[#1e1e2e] transition file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#dbeafe] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1d4ed8] hover:file:bg-[#bfdbfe] focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#3f3f3f] dark:bg-[#111111] dark:text-[#f5f5f5] dark:file:bg-[#2a2a2a] dark:file:text-[#ff9e64] dark:hover:file:bg-[#3f3f3f] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
            />

            <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                {helperText ||
                    `Format gambar (JPG, PNG, WEBP, GIF, BMP) akan otomatis dikonversi ke WebP (maks. ${maxMbLabel}).`}
            </p>

            {/* Status konversi */}
            {converting && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[#1e66f5]/30 bg-[#dbeafe]/70 px-3 py-1.5 text-xs text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/10 dark:text-[#ff9e64]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#1e66f5] dark:bg-[#ff9e64]" />
                    <span>Mengonversi gambar ke format WebP...</span>
                </div>
            )}

            {!converting && meta && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3 py-2 text-xs dark:border-[#2a2a2a] dark:bg-[#111111]/80">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]">
                            {meta.type === 'image/webp' ? 'WEBP' : 'GAMBAR'}
                        </span>
                        <span className="max-w-[200px] truncate font-mono text-[#1e1e2e] dark:text-[#f5f5f5]">
                            {meta.name}
                        </span>
                        <span className="text-[#5c5f77] dark:text-[#a3a3a3]">
                            {meta.wasConverted
                                ? `${formatFileSize(meta.originalSize)} → ${formatFileSize(meta.convertedSize)}`
                                : formatFileSize(meta.convertedSize)}
                            {savedPercent > 0 ? ` (-${savedPercent}%)` : ''}
                            {meta.width && meta.height
                                ? ` • ${meta.width}×${meta.height}px`
                                : ''}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={clearSelection}
                        className="text-xs font-medium text-[#e11d48] transition hover:text-[#be123c] dark:text-[#f38ba8] dark:hover:text-[#eba0ac]"
                    >
                        Hapus pilihan
                    </button>
                </div>
            )}

            <InputError
                message={error}
                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
            />

            {/* Pratinjau Foto Saat Ini & Foto Baru */}
            {(showCurrentCard || previewUrl) && (
                <div
                    className={`mt-3 grid grid-cols-1 gap-4 ${
                        showCurrentCard && previewUrl ? 'sm:grid-cols-2' : ''
                    }`}
                >
                    {showCurrentCard && (
                        <div className="rounded-xl border border-[#ccd0da] bg-[#f8fafc] p-3 dark:border-[#2a2a2a] dark:bg-[#090909]">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                {currentLabel}
                            </p>
                            {currentUrl && !currentPhotoError ? (
                                <img
                                    src={currentUrl}
                                    alt={currentAlt}
                                    onError={() => setCurrentPhotoError(true)}
                                    className="mx-auto max-h-48 rounded-lg object-contain"
                                />
                            ) : (
                                <div className="flex h-36 flex-col items-center justify-center rounded-lg border border-dashed border-[#ccd0da] bg-white px-3 text-center text-xs text-[#8c8fa1] dark:border-[#3f3f3f] dark:bg-[#1b1b1b]/60 dark:text-[#737373]">
                                    <span>Pratinjau foto belum tersedia</span>
                                    {currentPath && (
                                        <span className="mt-1 break-all font-mono text-[10px]">
                                            {currentPath}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {previewUrl && (
                        <div className="rounded-xl border border-[#1e66f5]/40 bg-[#f8fafc] p-3 dark:border-[#ff9e64]/40 dark:bg-[#090909]">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#1d4ed8] dark:text-[#ff9e64]">
                                {previewLabel}
                            </p>
                            <img
                                src={previewUrl}
                                alt={previewLabel}
                                className="mx-auto max-h-56 rounded-lg object-contain"
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
