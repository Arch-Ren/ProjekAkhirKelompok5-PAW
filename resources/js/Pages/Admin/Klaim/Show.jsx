import { Fragment, useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MainLayout from '@/Layouts/MainLayout';

function formatTanggal(value) {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(parsed);
}

function formatWaktu(value) {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed);
}

function resolveFotoUrl(path) {
    if (!path) {
        return null;
    }

    if (
        path.startsWith('http://') ||
        path.startsWith('https://') ||
        path.startsWith('/')
    ) {
        return path;
    }

    return `/storage/${path}`;
}

function labelMetode(metode) {
    if (metode === 'qr_form' || metode === 'Scan QR') {
        return 'QR Form (Google Form)';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM (Kartu Tanda Mahasiswa)';
    }

    return metode || '-';
}

function FotoPreview({ path, alt, emptyLabel }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(path);

    if (!url || failed) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] px-4 py-8 text-center dark:border-[#45475a] dark:bg-[#1e1e2e]/70">
                <svg
                    className="h-8 w-8 text-[#8c8fa1] dark:text-[#6c7086]"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                </svg>
                <p className="mt-2 text-xs font-medium text-[#5c5f77] dark:text-[#a6adc8]">
                    {emptyLabel}
                </p>
                {path && (
                    <p className="mt-1 break-all font-mono text-[11px] text-[#8c8fa1] dark:text-[#6c7086]">
                        {path}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="overflow-hidden rounded-xl border border-[#ccd0da] bg-[#f1f5f9] dark:border-[#313244] dark:bg-[#11111b]">
                <img
                    src={url}
                    alt={alt}
                    onError={() => setFailed(true)}
                    className="max-h-64 w-full object-contain"
                />
            </div>
            <div className="flex justify-end">
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                >
                    <span>Buka ukuran penuh</span>
                    <span aria-hidden="true">↗</span>
                </a>
            </div>
        </div>
    );
}

export default function Show({
    klaim,
    statusKlaim = {},
    ringkasanBarang = {
        jumlah_klaim_lain: 0,
        jumlah_klaim_diajukan_lain: 0,
        sudah_ada_disetujui: false,
    },
}) {
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [approving, setApproving] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    const {
        data: rejectData,
        setData: setRejectData,
        patch: patchReject,
        processing: rejecting,
        errors: rejectErrors,
        reset: resetReject,
        clearErrors: clearRejectErrors,
    } = useForm({
        alasan_penolakan: '',
    });

    const barang = klaim?.barang_temuan ?? null;
    const penemu = barang?.penemu ?? null;
    const mahasiswa = klaim?.mahasiswa ?? null;
    const serahTerima = klaim?.serah_terima ?? null;

    const namaPenemu = penemu?.nama_penemu ?? barang?.nama_penemu ?? '-';
    const statusPenemu = penemu?.status_penemu ?? barang?.status_penemu ?? '-';
    const nimPenemu = penemu?.nim ?? barang?.nim_penemu ?? null;

    const statusBadgeMap = {
        [statusKlaim.DIAJUKAN]:
            'border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]',
        [statusKlaim.DISETUJUI]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]',
        [statusKlaim.DITOLAK]:
            'border-rose-500/30 bg-rose-500/10 text-[#e11d48] dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]',
        [statusKlaim.DIKEMBALIKAN]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]',
    };

    const badgeClass =
        statusBadgeMap[klaim?.status_klaim] ??
        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]';

    const isDiajukan = klaim?.status_klaim === statusKlaim.DIAJUKAN;
    const siapSerahTerima =
        klaim?.status_klaim === statusKlaim.DISETUJUI && !serahTerima;

    const handleApprove = () => {
        setApproving(true);
        router.patch(
            route('admin.klaim.setujui', klaim.id_klaim),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setApproving(false);
                    setShowApproveModal(false);
                },
            },
        );
    };

    const closeRejectModal = () => {
        if (!rejecting) {
            setShowRejectModal(false);
            clearRejectErrors();
        }
    };

    const handleRejectSubmit = (e) => {
        e.preventDefault();
        patchReject(route('admin.klaim.tolak', klaim.id_klaim), {
            preserveScroll: true,
            onSuccess: () => {
                resetReject();
                setShowRejectModal(false);
            },
        });
    };

    return (
        <MainLayout title={`Detail Klaim — ${klaim?.kode_klaim ?? ''}`}>
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Navigasi & Judul */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <Link
                            href={route('admin.klaim.index')}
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
                            <span>Kembali ke Daftar Klaim</span>
                        </Link>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                                Detail Klaim
                            </h1>
                            <span
                                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeClass}`}
                            >
                                {klaim?.status_klaim || '-'}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            Kode Klaim{' '}
                            <span className="font-mono font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                {klaim?.kode_klaim || '-'}
                            </span>{' '}
                            • Diajukan pada {formatTanggal(klaim?.tanggal_klaim)}
                        </p>
                    </div>

                    {/* Tombol Aksi Kontekstual */}
                    <div className="flex flex-wrap items-center gap-2">
                        {isDiajukan && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2 text-sm font-semibold text-[#e11d48] transition hover:border-[#e11d48] hover:bg-rose-100 dark:border-[#f38ba8]/50 dark:bg-[#f38ba8]/15 dark:text-[#f38ba8] dark:hover:border-[#f38ba8] dark:hover:bg-[#f38ba8]/25"
                                >
                                    Tolak Klaim
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        ringkasanBarang?.sudah_ada_disetujui
                                    }
                                    onClick={() => setShowApproveModal(true)}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#a6e3a1] dark:text-[#11111b] dark:hover:bg-[#94e2d5]"
                                >
                                    Setujui Klaim
                                </button>
                            </>
                        )}

                        {siapSerahTerima && (
                            <Link
                                href={route('admin.serah-terima.create', {
                                    klaim: klaim.id_klaim,
                                })}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 dark:bg-[#a6e3a1] dark:text-[#11111b] dark:hover:bg-[#94e2d5]"
                            >
                                <span>Catat Serah Terima</span>
                            </Link>
                        )}

                        {serahTerima && (
                            <Link
                                href={route(
                                    'admin.serah-terima.show',
                                    serahTerima.id_serah_terima,
                                )}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                            >
                                <span>Lihat Bukti Serah Terima</span>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Peringatan jika ada klaim lain yang sudah disetujui untuk barang yang sama */}
                {isDiajukan && ringkasanBarang?.sudah_ada_disetujui && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                        Barang temuan ini sudah memiliki klaim lain yang
                        berstatus{' '}
                        <span className="font-semibold">
                            Disetujui / Dikembalikan
                        </span>
                        . Sesuai aturan bisnis, satu barang hanya boleh
                        memiliki satu klaim disetujui.
                    </div>
                )}

                {/* Perbandingan Berdampingan: Detail Klaim (Kiri) vs Detail Barang Privat (Kanan) */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Kartu Kiri: Detail Pengajuan Klaim */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <div className="flex items-center justify-between border-b border-[#e6e9ef] pb-4 dark:border-[#313244]">
                            <div>
                                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Data Pengajuan Klaim
                                </h2>
                                <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Informasi pengklaim dan bukti kepemilikan
                                    yang diajukan.
                                </p>
                            </div>
                            <span className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 font-mono text-xs text-[#1e66f5] dark:border-[#313244] dark:bg-[#1e1e2e] dark:text-[#89b4fa]">
                                #{klaim?.id_klaim}
                            </span>
                        </div>

                        {/* Identitas Pengklaim (dari tabel mahasiswa) */}
                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Nama Pengklaim
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {mahasiswa?.nama || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    NIM Pengklaim
                                </dt>
                                <dd className="mt-1 font-mono text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {klaim?.nim_pengklaim || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Program Studi
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {mahasiswa?.prodi || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Email Mahasiswa
                                </dt>
                                <dd className="mt-1 break-all text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {mahasiswa?.email || '-'}
                                </dd>
                            </div>
                        </dl>

                        {/* Deskripsi Ciri Pengklaim */}
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Deskripsi Ciri dari Pengklaim
                            </h3>
                            <div className="mt-2 whitespace-pre-line rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-4 text-sm leading-relaxed text-[#1e1e2e] dark:border-[#313244] dark:bg-[#1e1e2e]/80 dark:text-[#cdd6f4]">
                                {klaim?.deskripsi_ciri || '-'}
                            </div>
                        </div>

                        {/* Foto Bukti */}
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Foto Bukti Kepemilikan
                            </h3>
                            <FotoPreview
                                path={klaim?.foto_bukti}
                                alt={`Foto bukti klaim ${klaim?.kode_klaim}`}
                                emptyLabel="Pratinjau foto bukti belum tersedia di storage."
                            />
                        </div>

                        {/* Alasan Penolakan (jika ada / status Ditolak) */}
                        {(klaim?.status_klaim === statusKlaim.DITOLAK ||
                            klaim?.alasan_penolakan) && (
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#e11d48] dark:text-[#f38ba8]">
                                    Alasan Penolakan
                                </h3>
                                <p className="mt-1.5 whitespace-pre-line text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {klaim?.alasan_penolakan || '-'}
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Kartu Kanan: Detail Barang Temuan (termasuk ciri_khusus & penemu yang privat) */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6e9ef] pb-4 dark:border-[#313244]">
                            <div>
                                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Data Barang Temuan
                                </h2>
                                <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Cocokkan ciri khusus privat barang dengan
                                    klaim di sebelah kiri.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {barang?.id_barang && (
                                    <Link
                                        href={route(
                                            'admin.barang-temuan.show',
                                            barang.id_barang,
                                        )}
                                        className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-[11px] font-medium text-[#2563eb] transition hover:border-[#2563eb]/40 hover:bg-[#eff6ff] dark:border-[#45475a] dark:bg-[#313244]/70 dark:text-[#89b4fa] dark:hover:border-[#89b4fa]/60 dark:hover:text-[#74c7ec]"
                                    >
                                        Detail Barang →
                                    </Link>
                                )}
                                <span className="rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]">
                                    Privat Admin
                                </span>
                            </div>
                        </div>

                        {/* Ciri Khusus Privat (disorot di atas agar mudah dibandingkan) */}
                        <div className="rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] p-4 dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10">
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1d4ed8] dark:text-[#89b4fa]">
                                    Ciri Khusus Barang (Privat)
                                </h3>
                                <span className="text-[11px] text-[#5c5f77] dark:text-[#a6adc8]">
                                    Tidak tampil di katalog publik
                                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {barang?.ciri_khusus ||
                                    'Tidak ada catatan ciri khusus.'}
                            </p>
                        </div>

                        {/* Ringkasan Info Barang */}
                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Deskripsi Singkat (Publik)
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang?.deskripsi_singkat || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang?.lokasi_ditemukan || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Waktu Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {formatWaktu(barang?.waktu_ditemukan)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Status Barang
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang?.status_barang || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Klaim Lain untuk Barang Ini
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {ringkasanBarang?.jumlah_klaim_lain ?? 0}{' '}
                                    klaim lain
                                </dd>
                            </div>
                        </dl>

                        {/* Foto Barang */}
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Foto Barang Temuan
                            </h3>
                            <FotoPreview
                                path={barang?.foto_barang}
                                alt={`Foto barang ${barang?.deskripsi_singkat ?? ''}`}
                                emptyLabel="Pratinjau foto barang belum tersedia di storage."
                            />
                        </div>

                        {/* Data Penemu (Privat) */}
                        <div className="rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-4 dark:border-[#313244] dark:bg-[#1e1e2e]/70">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Data Penemu (Privat)
                            </h3>
                            <dl className="mt-2.5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Nama Penemu
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        {namaPenemu}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Status Penemu
                                    </dt>
                                    <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        {statusPenemu}
                                        {nimPenemu ? ` (${nimPenemu})` : ''}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </section>
                </div>

                {/* Ringkasan Serah Terima jika barang sudah diserahkan */}
                {serahTerima && (
                    <section className="flex flex-col gap-4 rounded-2xl border border-[#1e66f5]/30 bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-[#89b4fa]/30 dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <div className="space-y-1">
                            <h2 className="text-sm font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                Barang Sudah Diserahterimakan
                            </h2>
                            <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Diambil oleh NIM{' '}
                                <span className="font-mono text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {serahTerima.nim_pengambil}
                                </span>{' '}
                                melalui{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {labelMetode(serahTerima.metode_validasi)}
                                </span>{' '}
                                pada {formatWaktu(serahTerima.waktu_serah_terima)}.
                            </p>
                        </div>

                        <Link
                            href={route(
                                'admin.serah-terima.show',
                                serahTerima.id_serah_terima,
                            )}
                            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#1e66f5]/40 bg-[#eff6ff] px-4 py-2 text-xs font-semibold text-[#1d4ed8] transition hover:border-[#1e66f5]/70 hover:bg-[#dbeafe] dark:border-[#89b4fa]/40 dark:bg-[#89b4fa]/15 dark:text-[#89b4fa] dark:hover:border-[#89b4fa]/70 dark:hover:bg-[#89b4fa]/25"
                        >
                            Buka Bukti Serah Terima
                        </Link>
                    </section>
                )}
            </div>

            {/* Modal Konfirmasi Setujui Klaim */}
            <Transition show={showApproveModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => !approving && setShowApproveModal(false)}
                >
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm dark:bg-[#11111b]/75" />
                    </TransitionChild>

                    <div className="fixed inset-0 overflow-y-auto p-4">
                        <div className="flex min-h-full items-center justify-center">
                            <TransitionChild
                                as={Fragment}
                                enter="ease-out duration-200"
                                enterFrom="opacity-0 translate-y-3 scale-95"
                                enterTo="opacity-100 translate-y-0 scale-100"
                                leave="ease-in duration-150"
                                leaveFrom="opacity-100 translate-y-0 scale-100"
                                leaveTo="opacity-0 translate-y-3 scale-95"
                            >
                                <DialogPanel className="w-full max-w-md rounded-2xl border border-[#ccd0da] bg-white p-6 text-[#1e1e2e] shadow-2xl shadow-slate-900/20 dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Setujui Klaim {klaim?.kode_klaim}?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                        Status klaim milik{' '}
                                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {mahasiswa?.nama ||
                                                klaim?.nim_pengklaim}
                                        </span>{' '}
                                        akan diubah menjadi{' '}
                                        <span className="font-semibold text-emerald-600 dark:text-[#a6e3a1]">
                                            Disetujui
                                        </span>{' '}
                                        dan email notifikasi akan dikirim ke{' '}
                                        <span className="font-mono text-xs text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {mahasiswa?.email || '-'}
                                        </span>
                                        .
                                    </p>

                                    {(ringkasanBarang?.jumlah_klaim_diajukan_lain ??
                                        0) > 0 && (
                                        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                                            Terdapat{' '}
                                            <span className="font-semibold">
                                                {
                                                    ringkasanBarang.jumlah_klaim_diajukan_lain
                                                }{' '}
                                                klaim Diajukan lain
                                            </span>{' '}
                                            untuk barang yang sama yang akan
                                            ditolak otomatis beserta email
                                            pemberitahuan.
                                        </div>
                                    )}

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowApproveModal(false)
                                            }
                                            disabled={approving}
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleApprove}
                                            disabled={approving}
                                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50 dark:bg-[#a6e3a1] dark:text-[#11111b] dark:hover:bg-[#94e2d5]"
                                        >
                                            {approving
                                                ? 'Memproses...'
                                                : 'Ya, Setujui'}
                                        </button>
                                    </div>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>

            {/* Modal Tolak Klaim dengan Input Alasan Penolakan */}
            <Transition show={showRejectModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={closeRejectModal}
                >
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm dark:bg-[#11111b]/75" />
                    </TransitionChild>

                    <div className="fixed inset-0 overflow-y-auto p-4">
                        <div className="flex min-h-full items-center justify-center">
                            <TransitionChild
                                as={Fragment}
                                enter="ease-out duration-200"
                                enterFrom="opacity-0 translate-y-3 scale-95"
                                enterTo="opacity-100 translate-y-0 scale-100"
                                leave="ease-in duration-150"
                                leaveFrom="opacity-100 translate-y-0 scale-100"
                                leaveTo="opacity-0 translate-y-3 scale-95"
                            >
                                <DialogPanel className="w-full max-w-md rounded-2xl border border-[#ccd0da] bg-white p-6 text-[#1e1e2e] shadow-2xl shadow-slate-900/20 dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Tolak Klaim {klaim?.kode_klaim}
                                    </DialogTitle>

                                    <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Alasan penolakan akan disimpan dan
                                        dikirimkan melalui email ke mahasiswa
                                        pengklaim.
                                    </p>

                                    <form
                                        onSubmit={handleRejectSubmit}
                                        className="mt-4 space-y-4"
                                    >
                                        <div>
                                            <InputLabel
                                                htmlFor="alasan_penolakan"
                                                value="Alasan Penolakan"
                                                className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                            />
                                            <textarea
                                                id="alasan_penolakan"
                                                name="alasan_penolakan"
                                                rows={4}
                                                value={
                                                    rejectData.alasan_penolakan
                                                }
                                                onChange={(e) =>
                                                    setRejectData(
                                                        'alasan_penolakan',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Misal: Ciri khusus yang disebutkan tidak sesuai dengan tanda pada barang temuan."
                                                required
                                                className="mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#e11d48] focus:outline-none focus:ring-2 focus:ring-[#e11d48]/30 dark:border-[#45475a] dark:bg-[#1e1e2e] dark:text-[#cdd6f4] dark:placeholder-[#6c7086] dark:focus:border-[#f38ba8] dark:focus:ring-[#f38ba8]/40"
                                            />
                                            <InputError
                                                message={
                                                    rejectErrors.alasan_penolakan
                                                }
                                                className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                            />
                                        </div>

                                        <div className="flex items-center justify-end gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={closeRejectModal}
                                                disabled={rejecting}
                                                className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={rejecting}
                                                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#11111b] dark:hover:bg-[#eba0ac]"
                                            >
                                                {rejecting
                                                    ? 'Mengirim...'
                                                    : 'Tolak Klaim'}
                                            </button>
                                        </div>
                                    </form>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </MainLayout>
    );
}
