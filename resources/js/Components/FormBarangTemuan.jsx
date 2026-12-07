import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import WebpImageInput from '@/Components/WebpImageInput';
import { getNowDateTimeLocalWib } from '@/utils/dateTime';

export const KATEGORI_BARANG_OPTIONS = [
    'Elektronik',
    'Dompet/Kartu',
    'Dokumen',
    'Kunci',
    'Aksesoris',
    'Lainnya',
];

export default function FormBarangTemuan({
    statusPenemuList = ['Cleaning Service', 'Mahasiswa'],
    lokasiList = [],
    cancelHref = null,
    onSuccess = null,
}) {
    const [convertingImage, setConvertingImage] = useState(false);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [clientErrors, setClientErrors] = useState({});

    // Pastikan hanya 2 status penemu sesuai enumerasi StatusPenemu & constraint DDL
    const radioStatusOptions =
        statusPenemuList.length >= 2
            ? statusPenemuList.slice(0, 2)
            : ['Cleaning Service', 'Mahasiswa'];
    const statusMahasiswa =
        radioStatusOptions.find((st) => st === 'Mahasiswa') ?? 'Mahasiswa';

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        foto_barang: null,
        deskripsi_singkat: '',
        kategori: '',
        ciri_khusus: '',
        lokasi_ditemukan: lokasiList[0] ?? '',
        waktu_ditemukan: getNowDateTimeLocalWib(),
        nama_penemu: '',
        status_penemu: radioStatusOptions[0] ?? 'Cleaning Service',
        nim: '',
    });

    const mergedErrors = { ...clientErrors, ...errors };
    const errorEntries = Object.values(mergedErrors).filter(Boolean);

    const clearFieldError = (field) => {
        if (clientErrors[field]) {
            setClientErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
        clearErrors(field);
    };

    const handleStatusPenemuChange = (value) => {
        clearFieldError('status_penemu');
        setData((prev) => ({
            ...prev,
            status_penemu: value,
            nim: value === statusMahasiswa ? prev.nim : '',
        }));
    };

    const handleReset = () => {
        setClientErrors({});
        clearErrors();
        setFileInputKey((prev) => prev + 1);
        setData({
            foto_barang: null,
            deskripsi_singkat: '',
            kategori: '',
            ciri_khusus: '',
            lokasi_ditemukan: lokasiList[0] ?? '',
            waktu_ditemukan: getNowDateTimeLocalWib(),
            nama_penemu: '',
            status_penemu: radioStatusOptions[0] ?? 'Cleaning Service',
            nim: '',
        });
    };

    const validateClient = () => {
        const nextErrors = {};
        if (!data.foto_barang) {
            nextErrors.foto_barang = 'Foto barang wajib diunggah (.jpg/.png/.webp).';
        }
        if (!data.deskripsi_singkat.trim()) {
            nextErrors.deskripsi_singkat = 'Deskripsi singkat barang wajib diisi.';
        }
        if (!data.kategori) {
            nextErrors.kategori = 'Kategori barang wajib dipilih.';
        }
        if (!data.lokasi_ditemukan.trim()) {
            nextErrors.lokasi_ditemukan = 'Lokasi ditemukan wajib diisi.';
        }
        if (!data.waktu_ditemukan) {
            nextErrors.waktu_ditemukan = 'Tanggal dan waktu ditemukan wajib diisi.';
        }
        if (!data.nama_penemu.trim()) {
            nextErrors.nama_penemu = 'Nama penemu wajib diisi.';
        }
        if (!radioStatusOptions.includes(data.status_penemu)) {
            nextErrors.status_penemu =
                'Status penemu harus Cleaning Service atau Mahasiswa.';
        }
        return nextErrors;
    };

    const submit = (e) => {
        e.preventDefault();
        if (convertingImage) {
            return;
        }

        const validation = validateClient();
        if (Object.keys(validation).length > 0) {
            setClientErrors(validation);
            return;
        }

        setClientErrors({});
        post(route('admin.barang-temuan.store'), {
            forceFormData: true,
            onSuccess: () => {
                handleReset();
                if (typeof onSuccess === 'function') {
                    onSuccess();
                }
            },
        });
    };

    const isMahasiswaPenemu = data.status_penemu === statusMahasiswa;

    const inputClass =
        'glass-sub mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 [color-scheme:light] dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40 dark:[color-scheme:dark]';

    return (
        <form
            onSubmit={submit}
            noValidate
            className="glass-surface space-y-6 rounded-2xl border p-5 transition-colors duration-200 sm:p-6"
        >
            {/* Banner Peringatan Galat Validasi (400 Bad Request) */}
            {errorEntries.length > 0 && (
                <div
                    role="alert"
                    className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-[#be123c] dark:border-[#f38ba8]/40 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]"
                >
                    <p className="font-semibold">
                        Validasi Gagal (400 Bad Request) — Lengkapi kolom wajib
                        bertanda (*):
                    </p>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs">
                        {errorEntries.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Bagian 1: Informasi Barang Temuan */}
            <div className="space-y-5">
                <div className="border-b border-[#e6e9ef] pb-3 dark:border-[#2a2a2a]">
                    <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                        Informasi Barang Temuan
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                        Kolom bertanda{' '}
                        <span className="font-semibold text-[#e11d48] dark:text-[#f38ba8]">
                            *
                        </span>{' '}
                        wajib diisi. Deskripsi singkat tidak memuat ciri khusus
                        sensitif.
                    </p>
                </div>

                <WebpImageInput
                    key={fileInputKey}
                    id="foto_barang"
                    name="foto_barang"
                    label="Foto Barang Temuan *"
                    required
                    error={mergedErrors.foto_barang}
                    helperText="Unggah foto barang (.jpg, .png, .webp) — otomatis dioptimalkan ke WebP."
                    previewLabel="Pratinjau Foto Barang (WebP)"
                    onChange={(file) => {
                        clearFieldError('foto_barang');
                        setData('foto_barang', file);
                    }}
                    onConvertingChange={setConvertingImage}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                        <InputLabel
                            htmlFor="deskripsi_singkat"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        >
                            Deskripsi Singkat (Tampil di Katalog Publik){' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </InputLabel>
                        <textarea
                            id="deskripsi_singkat"
                            name="deskripsi_singkat"
                            rows={3}
                            maxLength={500}
                            value={data.deskripsi_singkat}
                            onChange={(e) => {
                                clearFieldError('deskripsi_singkat');
                                setData('deskripsi_singkat', e.target.value);
                            }}
                            placeholder="Contoh: Tumbler hitam stainless 500ml (tanpa ciri khusus sensitif)"
                            required
                            className={inputClass}
                        />
                        <InputError
                            message={mergedErrors.deskripsi_singkat}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="kategori"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        >
                            Kategori Barang{' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </InputLabel>
                        <select
                            id="kategori"
                            name="kategori"
                            value={data.kategori}
                            onChange={(e) => {
                                clearFieldError('kategori');
                                setData('kategori', e.target.value);
                            }}
                            required
                            className={inputClass}
                        >
                            <option value="">-- Pilih Kategori --</option>
                            {KATEGORI_BARANG_OPTIONS.map((kat) => (
                                <option key={kat} value={kat}>
                                    {kat}
                                </option>
                            ))}
                        </select>
                        <p className="mt-1.5 text-[11px] text-[#5c5f77] dark:text-[#a3a3a3]">
                            Klasifikasi sesuai SKPL v1.1 (LF-F-02).
                        </p>
                        <InputError
                            message={mergedErrors.kategori}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <InputLabel
                            htmlFor="ciri_khusus"
                            value="Ciri Khusus Barang (Privat Admin — Opsional)"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        />
                        <span className="rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/10 dark:text-[#ff9e64]">
                            Privat Admin — tidak tampil di katalog publik
                        </span>
                    </div>
                    <textarea
                        id="ciri_khusus"
                        name="ciri_khusus"
                        rows={2}
                        maxLength={1000}
                        value={data.ciri_khusus}
                        onChange={(e) => setData('ciri_khusus', e.target.value)}
                        placeholder="Catat detail pembeda untuk memverifikasi pemilik asli (stiker, goresan, isi di dalam, dll.)"
                        className={inputClass}
                    />
                    <InputError
                        message={mergedErrors.ciri_khusus}
                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <InputLabel
                            htmlFor="lokasi_ditemukan"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        >
                            Lokasi Ditemukan{' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </InputLabel>
                        <input
                            id="lokasi_ditemukan"
                            type="text"
                            name="lokasi_ditemukan"
                            list="lokasi-filkom-options"
                            maxLength={150}
                            value={data.lokasi_ditemukan}
                            onChange={(e) => {
                                clearFieldError('lokasi_ditemukan');
                                setData('lokasi_ditemukan', e.target.value);
                            }}
                            placeholder="Contoh: Gedung F Lantai 2 / Ruang F3.4"
                            required
                            className={inputClass}
                        />
                        <datalist id="lokasi-filkom-options">
                            {lokasiList.map((lok) => (
                                <option key={lok} value={lok} />
                            ))}
                        </datalist>
                        <InputError
                            message={mergedErrors.lokasi_ditemukan}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="waktu_ditemukan"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        >
                            Tanggal &amp; Waktu Ditemukan{' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </InputLabel>
                        <input
                            id="waktu_ditemukan"
                            type="datetime-local"
                            name="waktu_ditemukan"
                            value={data.waktu_ditemukan}
                            onChange={(e) => {
                                clearFieldError('waktu_ditemukan');
                                setData('waktu_ditemukan', e.target.value);
                            }}
                            required
                            className={inputClass}
                        />
                        <InputError
                            message={mergedErrors.waktu_ditemukan}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>
                </div>
            </div>

            {/* Bagian 2: Data Penemu (Privat Admin — LF-BR-03) */}
            <div className="space-y-5 border-t border-[#e6e9ef] pt-6 dark:border-[#2a2a2a]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                            Data Penemu
                        </h2>
                        <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                            Privat Admin — tidak tampil di katalog publik /
                            LF-BR-03
                        </p>
                    </div>
                    <span className="rounded-full border border-amber-500/30 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                        Privat Admin (LF-BR-03)
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <InputLabel
                            htmlFor="nama_penemu"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        >
                            Nama Penemu{' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </InputLabel>
                        <input
                            id="nama_penemu"
                            type="text"
                            name="nama_penemu"
                            maxLength={100}
                            value={data.nama_penemu}
                            onChange={(e) => {
                                clearFieldError('nama_penemu');
                                setData('nama_penemu', e.target.value);
                            }}
                            placeholder="Contoh: Pak Slamet / Rizky Maulana"
                            required
                            className={inputClass}
                        />
                        <InputError
                            message={mergedErrors.nama_penemu}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>

                    <div>
                        <span className="block text-sm font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                            Status Penemu{' '}
                            <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                *
                            </span>
                        </span>
                        <div
                            role="radiogroup"
                            aria-label="Status Penemu"
                            className="mt-1.5 grid grid-cols-2 gap-3"
                        >
                            {radioStatusOptions.map((st) => {
                                const checked = data.status_penemu === st;
                                return (
                                    <label
                                        key={st}
                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition ${
                                            checked
                                                ? 'border-[#1e66f5] bg-[#1e66f5]/10 text-[#1d4ed8] dark:border-[#ff9e64] dark:bg-[#ff9e64]/15 dark:text-[#ff9e64]'
                                                : 'glass-sub text-[#4c4f69] hover:border-[#1e66f5]/40 dark:text-[#a3a3a3] dark:hover:border-[#ff9e64]/40'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="status_penemu"
                                            value={st}
                                            checked={checked}
                                            onChange={() =>
                                                handleStatusPenemuChange(st)
                                            }
                                            className="h-4 w-4 border-[#ccd0da] text-[#1e66f5] focus:ring-[#1e66f5] dark:border-[#3f3f3f] dark:bg-black/40 dark:text-[#ff9e64] dark:focus:ring-[#ff9e64]"
                                        />
                                        <span>{st}</span>
                                    </label>
                                );
                            })}
                        </div>
                        <InputError
                            message={mergedErrors.status_penemu}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>
                </div>

                {isMahasiswaPenemu && (
                    <div>
                        <InputLabel
                            htmlFor="nim"
                            value="NIM Penemu (Mahasiswa — Opsional)"
                            className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                        />
                        <input
                            id="nim"
                            type="text"
                            name="nim"
                            maxLength={20}
                            value={data.nim}
                            onChange={(e) => {
                                clearFieldError('nim');
                                setData('nim', e.target.value);
                            }}
                            placeholder="Contoh: 225150200111010"
                            className={`${inputClass} font-mono`}
                        />
                        <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                            Opsional; jika diisi, NIM harus terdaftar di data
                            mahasiswa FILKOM.
                        </p>
                        <InputError
                            message={mergedErrors.nim}
                            className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                        />
                    </div>
                )}
            </div>

            {/* Tombol Aksi: Simpan Barang Temuan & Reset */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#2a2a2a]">
                {cancelHref && (
                    <Link
                        href={cancelHref}
                        className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                    >
                        Batal
                    </Link>
                )}
                <button
                    type="button"
                    onClick={handleReset}
                    disabled={processing}
                    className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#5c5f77] transition hover:bg-[#e6e9ef] hover:text-[#1e1e2e] disabled:opacity-50 dark:border-[#3f3f3f] dark:text-[#a3a3a3] dark:hover:bg-[#2a2a2a] dark:hover:text-[#f5f5f5]"
                >
                    Reset
                </button>
                <button
                    type="submit"
                    disabled={processing || convertingImage}
                    className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50 dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                >
                    {convertingImage
                        ? 'Mengonversi Gambar...'
                        : processing
                          ? 'Menyimpan...'
                          : 'Simpan Barang Temuan'}
                </button>
            </div>
        </form>
    );
}
