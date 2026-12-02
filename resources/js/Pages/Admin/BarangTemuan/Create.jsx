import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import WebpImageInput from '@/Components/WebpImageInput';
import MainLayout from '@/Layouts/MainLayout';

function getDefaultWaktuLocal() {
    const now = new Date();
    now.setSeconds(0, 0);
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export default function Create({
    statusPenemuList = [],
    lokasiList = [],
}) {
    const [convertingImage, setConvertingImage] = useState(false);
    const statusMahasiswa = statusPenemuList[1] ?? '';

    const { data, setData, post, processing, errors } = useForm({
        foto_barang: null,
        deskripsi_singkat: '',
        ciri_khusus: '',
        lokasi_ditemukan: lokasiList[0] ?? '',
        waktu_ditemukan: getDefaultWaktuLocal(),
        nama_penemu: '',
        status_penemu: statusPenemuList[0] ?? '',
        nim: '',
    });

    const handleStatusPenemuChange = (value) => {
        setData((prev) => ({
            ...prev,
            status_penemu: value,
            nim: value === statusMahasiswa ? prev.nim : '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        if (convertingImage) {
            return;
        }

        post(route('admin.barang-temuan.store'), {
            forceFormData: true,
        });
    };

    const isMahasiswaPenemu =
        Boolean(statusMahasiswa) && data.status_penemu === statusMahasiswa;

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 [color-scheme:light] dark:border-[#45475a] dark:bg-[#1e1e2e] dark:text-[#cdd6f4] dark:placeholder-[#6c7086] dark:focus:border-[#89b4fa] dark:focus:ring-[#89b4fa]/40 dark:[color-scheme:dark]';

    return (
        <MainLayout title="Catat Barang Temuan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('admin.barang-temuan.index')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#45475a] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/60 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
                    >
                        <svg
                            className="h-4 w-4 shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                            />
                        </svg>
                        <span>Kembali ke Daftar Barang Temuan</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                        Catat Barang Temuan Baru
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                        Barang yang dicatat akan otomatis berstatus{' '}
                        <span className="font-medium text-emerald-600 dark:text-[#a6e3a1]">
                            Tersimpan
                        </span>{' '}
                        dan tampil di katalog publik (tanpa ciri khusus dan data
                        penemu).
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40"
                >
                    {/* Bagian 1: Informasi Barang */}
                    <div className="space-y-5">
                        <div className="border-b border-[#e6e9ef] pb-3 dark:border-[#313244]">
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Informasi Barang Temuan
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Lengkapi foto, deskripsi publik, ciri khusus
                                privat, serta lokasi dan waktu penemuan.
                            </p>
                        </div>

                        <WebpImageInput
                            id="foto_barang"
                            name="foto_barang"
                            label="Foto Barang Temuan"
                            required
                            error={errors.foto_barang}
                            previewLabel="Pratinjau Foto Barang (WebP)"
                            onChange={(file) => setData('foto_barang', file)}
                            onConvertingChange={setConvertingImage}
                        />

                        <div>
                            <InputLabel
                                htmlFor="deskripsi_singkat"
                                value="Deskripsi Singkat (Tampil di Katalog Publik)"
                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                            />
                            <textarea
                                id="deskripsi_singkat"
                                name="deskripsi_singkat"
                                rows={3}
                                maxLength={500}
                                value={data.deskripsi_singkat}
                                onChange={(e) =>
                                    setData('deskripsi_singkat', e.target.value)
                                }
                                placeholder="Contoh: Tumbler hitam stainless 500ml"
                                required
                                className={inputClass}
                            />
                            <InputError
                                message={errors.deskripsi_singkat}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <InputLabel
                                    htmlFor="ciri_khusus"
                                    value="Ciri Khusus Barang (Privat Admin — Opsional)"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <span className="rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]">
                                    Tidak tampil di publik
                                </span>
                            </div>
                            <textarea
                                id="ciri_khusus"
                                name="ciri_khusus"
                                rows={3}
                                maxLength={1000}
                                value={data.ciri_khusus}
                                onChange={(e) =>
                                    setData('ciri_khusus', e.target.value)
                                }
                                placeholder="Catat detail pembeda untuk memverifikasi pemilik asli (stiker, goresan, isi di dalam, dll.)"
                                className={inputClass}
                            />
                            <InputError
                                message={errors.ciri_khusus}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="lokasi_ditemukan"
                                    value="Lokasi Ditemukan"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <select
                                    id="lokasi_ditemukan"
                                    name="lokasi_ditemukan"
                                    value={data.lokasi_ditemukan}
                                    onChange={(e) =>
                                        setData(
                                            'lokasi_ditemukan',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={inputClass}
                                >
                                    <option value="">-- Pilih Lokasi --</option>
                                    {lokasiList.map((lok) => (
                                        <option key={lok} value={lok}>
                                            {lok}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.lokasi_ditemukan}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="waktu_ditemukan"
                                    value="Waktu Ditemukan"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <input
                                    id="waktu_ditemukan"
                                    type="datetime-local"
                                    name="waktu_ditemukan"
                                    value={data.waktu_ditemukan}
                                    onChange={(e) =>
                                        setData(
                                            'waktu_ditemukan',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.waktu_ditemukan}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bagian 2: Data Penemu (Privat) */}
                    <div className="space-y-5 border-t border-[#e6e9ef] pt-6 dark:border-[#313244]">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Data Penemu (Privat)
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Hanya dapat dilihat petugas keamanan untuk
                                catatan bukti penyerahan barang.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="status_penemu"
                                    value="Status Penemu"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <select
                                    id="status_penemu"
                                    name="status_penemu"
                                    value={data.status_penemu}
                                    onChange={(e) =>
                                        handleStatusPenemuChange(e.target.value)
                                    }
                                    required
                                    className={inputClass}
                                >
                                    {statusPenemuList.map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.status_penemu}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="nama_penemu"
                                    value="Nama Penemu"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <input
                                    id="nama_penemu"
                                    type="text"
                                    name="nama_penemu"
                                    maxLength={100}
                                    value={data.nama_penemu}
                                    onChange={(e) =>
                                        setData('nama_penemu', e.target.value)
                                    }
                                    placeholder="Contoh: Pak Slamet / Rizky Maulana"
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.nama_penemu}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        {isMahasiswaPenemu && (
                            <div>
                                <InputLabel
                                    htmlFor="nim"
                                    value="NIM Penemu (Mahasiswa)"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <input
                                    id="nim"
                                    type="text"
                                    name="nim"
                                    maxLength={20}
                                    value={data.nim}
                                    onChange={(e) =>
                                        setData('nim', e.target.value)
                                    }
                                    placeholder="Contoh: 225150200111010"
                                    className={`${inputClass} font-mono`}
                                />
                                <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Opsional; jika diisi, NIM harus terdaftar di
                                    data mahasiswa FILKOM.
                                </p>
                                <InputError
                                    message={errors.nim}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#313244]">
                        <Link
                            href={route('admin.barang-temuan.index')}
                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing || convertingImage}
                            className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50 dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                        >
                            {convertingImage
                                ? 'Mengonversi Gambar...'
                                : processing
                                  ? 'Menyimpan...'
                                  : 'Simpan Barang Temuan'}
                        </button>
                    </div>
                </form>
            </div>
        </MainLayout>
    );
}
