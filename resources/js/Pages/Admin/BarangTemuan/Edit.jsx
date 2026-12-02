import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import WebpImageInput from '@/Components/WebpImageInput';
import MainLayout from '@/Layouts/MainLayout';
import { toDateInputWib, toDateTimeLocalWib } from '@/utils/dateTime';

export default function Edit({
    barang,
    statusPenemuList = [],
    statusBarangList = [],
    lokasiList = [],
}) {
    const [convertingImage, setConvertingImage] = useState(false);

    const statusMahasiswa = statusPenemuList[1] ?? '';

    const lokasiOptions =
        barang?.lokasi_ditemukan &&
        !lokasiList.includes(barang.lokasi_ditemukan)
            ? [barang.lokasi_ditemukan, ...lokasiList]
            : lokasiList;

    const { data, setData, post, processing, errors } = useForm({
        _method: 'put',
        foto_barang: null,
        deskripsi_singkat: barang?.deskripsi_singkat ?? '',
        ciri_khusus: barang?.ciri_khusus ?? '',
        lokasi_ditemukan: barang?.lokasi_ditemukan ?? lokasiOptions[0] ?? '',
        waktu_ditemukan: toDateTimeLocalWib(barang?.waktu_ditemukan),
        status_barang: barang?.status_barang ?? statusBarangList[0] ?? '',
        tindak_lanjut: barang?.tindak_lanjut ?? '',
        tanggal_tindak_lanjut: toDateInputWib(barang?.tanggal_tindak_lanjut),
        nama_penemu: barang?.penemu?.nama_penemu ?? '',
        status_penemu:
            barang?.penemu?.status_penemu ?? statusPenemuList[0] ?? '',
        nim: barang?.penemu?.nim ?? '',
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

        post(route('admin.barang-temuan.update', barang.id_barang), {
            forceFormData: true,
        });
    };

    const isMahasiswaPenemu =
        Boolean(statusMahasiswa) && data.status_penemu === statusMahasiswa;
    const hasTindakLanjut = data.tindak_lanjut.trim().length > 0;

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 [color-scheme:light] dark:border-[#3f3f3f] dark:bg-[#111111] dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40 dark:[color-scheme:dark]';

    return (
        <MainLayout title={`Edit Barang Temuan #${barang?.id_barang ?? ''}`}>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route(
                            'admin.barang-temuan.show',
                            barang.id_barang,
                        )}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#3f3f3f] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/60 dark:hover:bg-[#2a2a2a] dark:hover:text-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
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
                        <span>Kembali ke Detail Barang</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                        Edit Barang Temuan #{barang?.id_barang}
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                        Perbarui informasi barang, status penyimpanan, catatan
                        tindak lanjut, atau data penemu.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40"
                >
                    {/* Bagian 1: Informasi Barang */}
                    <div className="space-y-5">
                        <div className="border-b border-[#e6e9ef] pb-3 dark:border-[#2a2a2a]">
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                Informasi Barang Temuan
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Biarkan input foto kosong jika tidak ingin
                                mengganti foto saat ini.
                            </p>
                        </div>

                        <WebpImageInput
                            id="foto_barang"
                            name="foto_barang"
                            label="Ganti Foto Barang (Opsional)"
                            error={errors.foto_barang}
                            currentUrl={barang?.foto_url}
                            currentPath={barang?.foto_barang}
                            currentAlt={barang?.deskripsi_singkat}
                            currentLabel="Foto Saat Ini"
                            previewLabel="Pratinjau Foto Baru (WebP)"
                            onChange={(file) => setData('foto_barang', file)}
                            onConvertingChange={setConvertingImage}
                        />

                        <div>
                            <InputLabel
                                htmlFor="deskripsi_singkat"
                                value="Deskripsi Singkat (Publik)"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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
                                required
                                className={inputClass}
                            />
                            <InputError
                                message={errors.deskripsi_singkat}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="ciri_khusus"
                                value="Ciri Khusus Barang (Privat Admin)"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />
                            <textarea
                                id="ciri_khusus"
                                name="ciri_khusus"
                                rows={3}
                                maxLength={1000}
                                value={data.ciri_khusus}
                                onChange={(e) =>
                                    setData('ciri_khusus', e.target.value)
                                }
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
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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
                                    {lokasiOptions.map((lok) => (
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
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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

                    {/* Bagian 2: Status & Tindak Lanjut */}
                    <div className="space-y-5 border-t border-[#e6e9ef] pt-6 dark:border-[#2a2a2a]">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                Status &amp; Tindak Lanjut
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Status selain {statusBarangList[0] || 'Tersimpan'}{' '}
                                otomatis disembunyikan dari katalog publik.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="status_barang"
                                    value="Status Barang"
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                                />
                                <select
                                    id="status_barang"
                                    name="status_barang"
                                    value={data.status_barang}
                                    onChange={(e) =>
                                        setData('status_barang', e.target.value)
                                    }
                                    required
                                    className={inputClass}
                                >
                                    {statusBarangList.map((st) => (
                                        <option key={st} value={st}>
                                            {st}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.status_barang}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="tanggal_tindak_lanjut"
                                    value={`Tanggal Tindak Lanjut${hasTindakLanjut ? ' (Wajib)' : ' (Opsional)'}`}
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                                />
                                <input
                                    id="tanggal_tindak_lanjut"
                                    type="date"
                                    name="tanggal_tindak_lanjut"
                                    value={data.tanggal_tindak_lanjut}
                                    onChange={(e) =>
                                        setData(
                                            'tanggal_tindak_lanjut',
                                            e.target.value,
                                        )
                                    }
                                    required={hasTindakLanjut}
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.tanggal_tindak_lanjut}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="tindak_lanjut"
                                value="Keterangan Tindak Lanjut (Opsional)"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />
                            <input
                                id="tindak_lanjut"
                                type="text"
                                name="tindak_lanjut"
                                maxLength={255}
                                value={data.tindak_lanjut}
                                onChange={(e) =>
                                    setData('tindak_lanjut', e.target.value)
                                }
                                placeholder="Contoh: Disimpan di gudang arsip / Disumbangkan setelah 3 bulan"
                                className={inputClass}
                            />
                            <InputError
                                message={errors.tindak_lanjut}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>
                    </div>

                    {/* Bagian 3: Data Penemu */}
                    <div className="space-y-5 border-t border-[#e6e9ef] pt-6 dark:border-[#2a2a2a]">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                Data Penemu (Privat)
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="status_penemu"
                                    value="Status Penemu"
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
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
                                <InputError
                                    message={errors.nim}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#2a2a2a]">
                        <Link
                            href={route(
                                'admin.barang-temuan.show',
                                barang.id_barang,
                            )}
                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing || convertingImage}
                            className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50 dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                        >
                            {convertingImage
                                ? 'Mengonversi Gambar...'
                                : processing
                                  ? 'Menyimpan...'
                                  : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </MainLayout>
    );
}
