import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import WebpImageInput from '@/Components/WebpImageInput';
import MainLayout from '@/Layouts/MainLayout';
import { formatWaktu as formatWaktuWib } from '@/utils/dateTime';

const formatWaktu = (value) => formatWaktuWib(value, { month: 'long' });

export default function Ajukan({ barang }) {
    const [fotoBarangError, setFotoBarangError] = useState(false);
    const [convertingImage, setConvertingImage] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        nim_pengklaim: '',
        deskripsi_ciri: '',
        foto_bukti: null,
    });

    const submit = (e) => {
        e.preventDefault();
        if (convertingImage) {
            return;
        }

        post(route('klaim.store', barang.id_barang), {
            forceFormData: true,
        });
    };

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#3f3f3f] dark:bg-[#111111] dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40';

    return (
        <MainLayout title="Ajukan Klaim Barang">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href="/"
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
                        <span>Kembali ke Beranda</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                        Ajukan Klaim Barang Temuan
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                        Lengkapi NIM, ciri khusus barang, dan foto bukti
                        kepemilikan untuk diverifikasi petugas keamanan.
                    </p>
                </div>

                {/* Ringkasan Barang Publik (tanpa ciri_khusus & penemu) */}
                <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                        Barang yang Diklaim
                    </h2>

                    <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
                        <div className="shrink-0">
                            {barang?.foto_url && !fotoBarangError ? (
                                <img
                                    src={barang.foto_url}
                                    alt={barang.deskripsi_singkat}
                                    onError={() => setFotoBarangError(true)}
                                    className="h-28 w-full rounded-xl border border-[#ccd0da] bg-[#f1f5f9] object-cover sm:w-36 dark:border-[#2a2a2a] dark:bg-[#090909]"
                                />
                            ) : (
                                <div className="flex h-28 w-full items-center justify-center rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] text-xs text-[#8c8fa1] sm:w-36 dark:border-[#3f3f3f] dark:bg-[#111111] dark:text-[#737373]">
                                    Foto barang
                                </div>
                            )}
                        </div>

                        <dl className="grid flex-1 grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Deskripsi Singkat
                                </dt>
                                <dd className="mt-0.5 font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {barang?.deskripsi_singkat || '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {barang?.lokasi_ditemukan || '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Waktu Ditemukan
                                </dt>
                                <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {formatWaktu(barang?.waktu_ditemukan)}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </section>

                {/* Form Pengajuan Klaim */}
                <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <InputLabel
                                htmlFor="nim_pengklaim"
                                value="NIM Mahasiswa"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />
                            <input
                                id="nim_pengklaim"
                                type="text"
                                name="nim_pengklaim"
                                value={data.nim_pengklaim}
                                onChange={(e) =>
                                    setData('nim_pengklaim', e.target.value)
                                }
                                placeholder="Contoh: 235150200111001"
                                maxLength={20}
                                required
                                className={`${inputClass} font-mono`}
                            />
                            <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Nama, program studi, dan email notifikasi akan
                                diambil otomatis dari data KTM mahasiswa FILKOM.
                            </p>
                            <InputError
                                message={errors.nim_pengklaim}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="deskripsi_ciri"
                                value="Deskripsi Ciri Khusus Barang"
                                className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                            />
                            <textarea
                                id="deskripsi_ciri"
                                name="deskripsi_ciri"
                                rows={4}
                                value={data.deskripsi_ciri}
                                onChange={(e) =>
                                    setData('deskripsi_ciri', e.target.value)
                                }
                                placeholder="Sebutkan ciri khusus yang hanya diketahui pemilik asli (misal: stiker, goresan, isi di dalam, gantungan, nomor seri, dll.)"
                                required
                                className={inputClass}
                            />
                            <InputError
                                message={errors.deskripsi_ciri}
                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                            />
                        </div>

                        <WebpImageInput
                            id="foto_bukti"
                            name="foto_bukti"
                            label="Foto Bukti Kepemilikan"
                            required
                            error={errors.foto_bukti}
                            helperText="Foto bukti (JPG, PNG, WEBP, GIF, BMP) otomatis dikonversi ke format WebP (maks. 2 MB) untuk mempercepat verifikasi."
                            previewLabel="Pratinjau Foto Bukti (WebP)"
                            onChange={(file) => setData('foto_bukti', file)}
                            onConvertingChange={setConvertingImage}
                        />

                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#2a2a2a]">
                            <Link
                                href="/"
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
                                      ? 'Mengirim Klaim...'
                                      : 'Kirim Pengajuan Klaim'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </MainLayout>
    );
}
