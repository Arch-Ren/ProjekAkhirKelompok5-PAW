import { useState } from 'react';
import { Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { formatTanggal } from '@/utils/dateTime';

export default function Sukses({ klaim }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!klaim?.kode_klaim) {
            return;
        }

        try {
            await navigator.clipboard.writeText(klaim.kode_klaim);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <MainLayout title="Pengajuan Klaim Berhasil">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
                <div className="w-full max-w-2xl rounded-2xl border border-[#ccd0da] bg-white p-6 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-8 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/50">
                    <div className="flex flex-col items-center text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1]">
                            <svg
                                className="h-7 w-7"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m4.5 12.75 6 6 9-13.5"
                                />
                            </svg>
                        </div>

                        <h1 className="mt-4 text-xl font-bold text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                            Pengajuan Klaim Berhasil Dikirim
                        </h1>
                        <p className="mt-1.5 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                            Simpan kode klaim di bawah ini untuk memantau hasil
                            verifikasi dari petugas keamanan FILKOM.
                        </p>

                        {/* Kotak Kode Klaim */}
                        <div className="mt-6 flex w-full flex-col items-center justify-between gap-3 rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] px-5 py-4 sm:flex-row dark:border-[#ff9e64]/40 dark:bg-[#ff9e64]/10">
                            <div className="text-center sm:text-left">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Kode Klaim Anda
                                </p>
                                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#1e66f5] dark:text-[#ff9e64]">
                                    {klaim?.kode_klaim}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCopy}
                                className="rounded-lg border border-[#1e66f5]/40 bg-white px-4 py-2 text-xs font-semibold text-[#1d4ed8] transition hover:bg-[#dbeafe] dark:border-[#ff9e64]/50 dark:bg-[#1b1b1b] dark:text-[#ff9e64] dark:hover:bg-[#2a2a2a]"
                            >
                                {copied ? 'Tersalin!' : 'Salin Kode'}
                            </button>
                        </div>
                    </div>

                    {/* Ringkasan Klaim */}
                    <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-4 text-sm sm:grid-cols-2 dark:border-[#2a2a2a] dark:bg-[#111111]/70">
                        <div>
                            <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Nama Pengklaim
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {klaim?.mahasiswa?.nama || '-'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                NIM
                            </dt>
                            <dd className="mt-0.5 font-mono text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {klaim?.nim_pengklaim || '-'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Barang Temuan
                            </dt>
                            <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {klaim?.barang_temuan?.deskripsi_singkat || '-'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Tanggal &amp; Status
                            </dt>
                            <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {formatTanggal(klaim?.tanggal_klaim)} •{' '}
                                <span className="font-semibold text-amber-600 dark:text-[#f9e2af]">
                                    {klaim?.status_klaim}
                                </span>
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-end">
                        <Link
                            href="/"
                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                        >
                            Kembali ke Beranda
                        </Link>
                        <Link
                            href={route('klaim.cek', {
                                kode: klaim?.kode_klaim,
                            })}
                            className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                        >
                            Cek Status Klaim
                        </Link>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
