import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MainLayout from '@/Layouts/MainLayout';

function toDateTimeLocal(value) {
    if (!value) {
        return '';
    }

    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
        return value;
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return '';
    }

    const pad = (n) => String(n).padStart(2, '0');
    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export default function Edit({ laporan }) {
    const { data, setData, patch, processing, errors } = useForm({
        nama_pelapor: laporan.nama_pelapor ?? '',
        kontak_pelapor: laporan.kontak_pelapor ?? '',
        deskripsi_barang_hilang: laporan.deskripsi_barang_hilang ?? '',
        perkiraan_lokasi: laporan.perkiraan_lokasi ?? '',
        perkiraan_waktu:
            laporan.perkiraan_waktu_input ||
            toDateTimeLocal(laporan.perkiraan_waktu),
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('admin.laporan-kehilangan.update', laporan.id_laporan));
    };

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#45475a] bg-[#1e1e2e] px-3.5 py-2.5 text-sm text-[#cdd6f4] placeholder-[#6c7086] shadow-sm transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40 [color-scheme:dark]';

    return (
        <MainLayout title="Ubah Laporan Kehilangan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route(
                            'admin.laporan-kehilangan.show',
                            laporan.id_laporan,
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
                        <span>Kembali ke Detail Laporan</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Ubah Laporan Kehilangan
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Perbarui informasi laporan kehilangan #{laporan.id_laporan}.
                    </p>
                </div>

                <div className="rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                    <form onSubmit={submit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="nama_pelapor"
                                    value="Nama Pelapor"
                                    className="!text-[#cdd6f4]"
                                />
                                <input
                                    id="nama_pelapor"
                                    type="text"
                                    name="nama_pelapor"
                                    value={data.nama_pelapor}
                                    onChange={(e) =>
                                        setData('nama_pelapor', e.target.value)
                                    }
                                    maxLength={100}
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.nama_pelapor}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="kontak_pelapor"
                                    value="Kontak Pelapor"
                                    className="!text-[#cdd6f4]"
                                />
                                <input
                                    id="kontak_pelapor"
                                    type="text"
                                    name="kontak_pelapor"
                                    value={data.kontak_pelapor}
                                    onChange={(e) =>
                                        setData(
                                            'kontak_pelapor',
                                            e.target.value,
                                        )
                                    }
                                    maxLength={100}
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.kontak_pelapor}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="deskripsi_barang_hilang"
                                value="Deskripsi Barang Hilang"
                                className="!text-[#cdd6f4]"
                            />
                            <textarea
                                id="deskripsi_barang_hilang"
                                name="deskripsi_barang_hilang"
                                rows={4}
                                value={data.deskripsi_barang_hilang}
                                onChange={(e) =>
                                    setData(
                                        'deskripsi_barang_hilang',
                                        e.target.value,
                                    )
                                }
                                required
                                className={inputClass}
                            />
                            <InputError
                                message={errors.deskripsi_barang_hilang}
                                className="mt-2 !text-[#f38ba8]"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="perkiraan_lokasi"
                                    value="Perkiraan Lokasi"
                                    className="!text-[#cdd6f4]"
                                />
                                <input
                                    id="perkiraan_lokasi"
                                    type="text"
                                    name="perkiraan_lokasi"
                                    value={data.perkiraan_lokasi}
                                    onChange={(e) =>
                                        setData(
                                            'perkiraan_lokasi',
                                            e.target.value,
                                        )
                                    }
                                    maxLength={150}
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.perkiraan_lokasi}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="perkiraan_waktu"
                                    value="Perkiraan Waktu Hilang"
                                    className="!text-[#cdd6f4]"
                                />
                                <input
                                    id="perkiraan_waktu"
                                    type="datetime-local"
                                    name="perkiraan_waktu"
                                    value={data.perkiraan_waktu}
                                    onChange={(e) =>
                                        setData(
                                            'perkiraan_waktu',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={inputClass}
                                />
                                <InputError
                                    message={errors.perkiraan_waktu}
                                    className="mt-2 !text-[#f38ba8]"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#313244] pt-5">
                            <Link
                                href={route(
                                    'admin.laporan-kehilangan.show',
                                    laporan.id_laporan,
                                )}
                                className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-[#cba6f7] px-5 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe] disabled:opacity-50"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
}
