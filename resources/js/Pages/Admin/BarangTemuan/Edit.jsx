import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import WebpImageInput from '@/Components/WebpImageInput';
import MainLayout from '@/Layouts/MainLayout';

function normalizeDatetimeLocal(value) {
    if (!value) {
        return '';
    }

    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
        return value.slice(0, 16);
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return '';
    }

    const offset = parsed.getTimezoneOffset() * 60000;
    return new Date(parsed.getTime() - offset).toISOString().slice(0, 16);
}

function normalizeDateInput(value) {
    if (!value) {
        return '';
    }

    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.slice(0, 10);
    }

    return '';
}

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
        waktu_ditemukan: normalizeDatetimeLocal(barang?.waktu_ditemukan),
        status_barang: barang?.status_barang ?? statusBarangList[0] ?? '',
        tindak_lanjut: barang?.tindak_lanjut ?? '',
        tanggal_tindak_lanjut: normalizeDateInput(
            barang?.tanggal_tindak_lanjut,
        ),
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
        'mt-1.5 block w-full rounded-lg border border-[#45475a] bg-[#1e1e2e] px-3.5 py-2.5 text-sm text-[#cdd6f4] placeholder-[#6c7086] shadow-sm transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40';

    return (
        <MainLayout title={`Edit Barang Temuan #${barang?.id_barang ?? ''}`}>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route(
                            'admin.barang-temuan.show',
                            barang.id_barang,
                        )}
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
                        <span>Kembali ke Detail Barang</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Edit Barang Temuan #{barang?.id_barang}
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Perbarui informasi barang, status penyimpanan, catatan
                        tindak lanjut, atau data penemu.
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
                                required
                                className={inputClass}
                            />
                            <InputError
                                message={errors.deskripsi_singkat}
                                className="mt-2 !text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="ciri_khusus"
                                value="Ciri Khusus Barang (Privat Admin)"
                                className="!text-[#cdd6f4]"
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
                                    {lokasiOptions.map((lok) => (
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

                    {/* Bagian 2: Status & Tindak Lanjut */}
                    <div className="space-y-5 border-t border-[#313244] pt-6">
                        <div>
                            <h2 className="text-base font-semibold text-[#cdd6f4]">
                                Status &amp; Tindak Lanjut
                            </h2>
                            <p className="mt-0.5 text-xs text-[#a6adc8]">
                                Status selain {statusBarangList[0] || 'Tersimpan'}{' '}
                                otomatis disembunyikan dari katalog publik.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="status_barang"
                                    value="Status Barang"
                                    className="!text-[#cdd6f4]"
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
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="tanggal_tindak_lanjut"
                                    value={`Tanggal Tindak Lanjut${hasTindakLanjut ? ' (Wajib)' : ' (Opsional)'}`}
                                    className="!text-[#cdd6f4]"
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
                                    className={`${inputClass} [color-scheme:dark]`}
                                />
                                <InputError
                                    message={errors.tanggal_tindak_lanjut}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="tindak_lanjut"
                                value="Keterangan Tindak Lanjut (Opsional)"
                                className="!text-[#cdd6f4]"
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
                                className="mt-2 !text-[#f38ba8]"
                            />
                        </div>
                    </div>

                    {/* Bagian 3: Data Penemu */}
                    <div className="space-y-5 border-t border-[#313244] pt-6">
                        <div>
                            <h2 className="text-base font-semibold text-[#cdd6f4]">
                                Data Penemu (Privat)
                            </h2>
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
                                <InputError
                                    message={errors.nim}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#313244] pt-5">
                        <Link
                            href={route(
                                'admin.barang-temuan.show',
                                barang.id_barang,
                            )}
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
                                  : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </MainLayout>
    );
}
