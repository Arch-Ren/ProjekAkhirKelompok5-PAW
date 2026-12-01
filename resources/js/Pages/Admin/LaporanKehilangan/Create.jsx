import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MainLayout from '@/Layouts/MainLayout';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        nama_pelapor: '',
        kontak_pelapor: '',
        deskripsi_barang_hilang: '',
        perkiraan_lokasi: '',
        perkiraan_waktu: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.laporan-kehilangan.store'));
    };

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#45475a] bg-[#1e1e2e] px-3.5 py-2.5 text-sm text-[#cdd6f4] placeholder-[#6c7086] shadow-sm transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40 [color-scheme:dark]';

    return (
        <MainLayout title="Tambah Laporan Kehilangan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('admin.laporan-kehilangan.index')}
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
                        <span>Kembali ke Daftar Laporan</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Tambah Laporan Kehilangan
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Catat informasi barang yang dilaporkan hilang di lingkungan FILKOM.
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
                                    placeholder="Nama lengkap pelapor"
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
                                    placeholder="No. WhatsApp / HP / Email"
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
                                placeholder="Tuliskan jenis barang, warna, merek, atau ciri-ciri khusus..."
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
                                    placeholder="Misal: Gedung F Lantai 2 / Kantin"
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
                                href={route('admin.laporan-kehilangan.index')}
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
                                    : 'Simpan Laporan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </MainLayout>
    );
}
