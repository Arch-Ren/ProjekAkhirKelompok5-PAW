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
        'mt-1.5 block w-full rounded-lg border border-[#45475a] bg-[#1e1e2e] px-3.5 py-2.5 text-sm text-[#cdd6f4] placeholder-[#6c7086] shadow-sm transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40';

    return (
        <MainLayout title="Catat Barang Temuan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('admin.barang-temuan.index')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#45475a] bg-[#181825] px-3.5 py-2 text-sm font-medium text-[#cdd6f4] shadow-sm transition hover:border-[#cba6f7]/60 hover:bg-[#313244] hover:text-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40"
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

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Catat Barang Temuan Baru
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Barang yang dicatat akan otomatis berstatus{' '}
                        <span className="font-medium text-[#a6e3a1]">
                            Tersimpan
                        </span>{' '}
                        dan tampil di katalog publik (tanpa ciri khusus dan data
                        penemu).
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6"
                >
                    {/* Bagian 1: Informasi Barang */}
                    <div className="space-y-5">
                        <div className="border-b border-[#313244] pb-3">
                            <h2 className="text-base font-semibold text-[#cdd6f4]">
                                Informasi Barang Temuan
                            </h2>
                            <p className="mt-0.5 text-xs text-[#a6adc8]">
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
                                className="!text-[#cdd6f4]"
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
                                className="mt-2 !text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <InputLabel
                                    htmlFor="ciri_khusus"
                                    value="Ciri Khusus Barang (Privat Admin — Opsional)"
                                    className="!text-[#cdd6f4]"
                                />
                                <span className="rounded-full border border-[#cba6f7]/30 bg-[#cba6f7]/10 px-2 py-0.5 text-[11px] font-medium text-[#cba6f7]">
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
                                className="mt-2 !text-[#f38ba8]"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="lokasi_ditemukan"
                                    value="Lokasi Ditemukan"
                                    className="!text-[#cdd6f4]"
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
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="waktu_ditemukan"
                                    value="Waktu Ditemukan"
                                    className="!text-[#cdd6f4]"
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
                                    className={`${inputClass} [color-scheme:dark]`}
                                />
                                <InputError
                                    message={errors.waktu_ditemukan}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bagian 2: Data Penemu (Privat) */}
                    <div className="space-y-5 border-t border-[#313244] pt-6">
                        <div>
                            <h2 className="text-base font-semibold text-[#cdd6f4]">
                                Data Penemu (Privat)
                            </h2>
                            <p className="mt-0.5 text-xs text-[#a6adc8]">
                                Hanya dapat dilihat petugas keamanan untuk
                                catatan bukti penyerahan barang.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="status_penemu"
                                    value="Status Penemu"
                                    className="!text-[#cdd6f4]"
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
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="nama_penemu"
                                    value="Nama Penemu"
                                    className="!text-[#cdd6f4]"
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
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        {isMahasiswaPenemu && (
                            <div>
                                <InputLabel
                                    htmlFor="nim"
                                    value="NIM Penemu (Mahasiswa)"
                                    className="!text-[#cdd6f4]"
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
                                <p className="mt-1.5 text-xs text-[#a6adc8]">
                                    Opsional; jika diisi, NIM harus terdaftar di
                                    data mahasiswa FILKOM.
                                </p>
                                <InputError
                                    message={errors.nim}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#313244] pt-5">
                        <Link
                            href={route('admin.barang-temuan.index')}
                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing || convertingImage}
                            className="rounded-lg bg-[#cba6f7] px-5 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe] disabled:opacity-50"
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
