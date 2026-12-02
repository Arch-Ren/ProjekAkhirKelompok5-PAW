import { Fragment, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import MainLayout from '@/Layouts/MainLayout';

function formatWaktu(value) {
    if (!value) {
        return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed);
}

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

function resolveFotoUrl(barang) {
    if (barang?.foto_url) {
        return barang.foto_url;
    }

    const path = barang?.foto_barang;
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

function FotoPreview({ barang }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(barang);

    if (!url || failed) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] px-4 py-10 text-center dark:border-[#45475a] dark:bg-[#1e1e2e]/70">
                <svg
                    className="h-9 w-9 text-[#8c8fa1] dark:text-[#6c7086]"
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
                    Pratinjau foto barang belum tersedia di storage.
                </p>
                {barang?.foto_barang && (
                    <p className="mt-1 break-all font-mono text-[11px] text-[#8c8fa1] dark:text-[#6c7086]">
                        {barang.foto_barang}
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
                    alt={barang?.deskripsi_singkat || 'Foto barang temuan'}
                    onError={() => setFailed(true)}
                    className="max-h-80 w-full object-contain"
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
    barang,
    statusBarangList = [],
    statusKlaim = {},
}) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const penemu = barang?.penemu ?? null;
    const klaimList = Array.isArray(barang?.klaim) ? barang.klaim : [];

    const statusBarangBadgeMap = {
        [statusBarangList[0]]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]',
        [statusBarangList[1]]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]',
        [statusBarangList[2]]:
            'border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]',
    };

    const statusKlaimBadgeMap = {
        [statusKlaim.DIAJUKAN]:
            'border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]',
        [statusKlaim.DISETUJUI]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]',
        [statusKlaim.DITOLAK]:
            'border-rose-500/30 bg-rose-500/10 text-[#e11d48] dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]',
        [statusKlaim.DIKEMBALIKAN]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]',
    };

    const badgeBarangClass =
        statusBarangBadgeMap[barang?.status_barang] ??
        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]';

    const isTersimpan =
        Boolean(statusBarangList[0]) &&
        barang?.status_barang === statusBarangList[0];

    const handleDelete = () => {
        setDeleting(true);
        router.delete(route('admin.barang-temuan.destroy', barang.id_barang), {
            onFinish: () => {
                setDeleting(false);
                setShowDeleteModal(false);
            },
        });
    };

    return (
        <MainLayout title={`Detail Barang Temuan #${barang?.id_barang ?? ''}`}>
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Navigasi & Tombol Aksi */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                                Detail Barang Temuan
                            </h1>
                            <span
                                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeBarangClass}`}
                            >
                                {barang?.status_barang || '-'}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            ID Barang{' '}
                            <span className="font-mono font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                #{barang?.id_barang}
                            </span>{' '}
                            • Ditemukan pada{' '}
                            {formatWaktu(barang?.waktu_ditemukan)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isTersimpan && (
                            <Link
                                href={route('klaim.create', barang.id_barang)}
                                className="inline-flex items-center rounded-lg border border-[#1e66f5]/40 bg-[#eff6ff] px-4 py-2 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1e66f5] hover:bg-[#dbeafe] dark:border-[#89b4fa]/50 dark:bg-[#89b4fa]/15 dark:text-[#89b4fa] dark:hover:border-[#89b4fa] dark:hover:bg-[#89b4fa]/25"
                            >
                                Form Klaim Publik
                            </Link>
                        )}
                        <Link
                            href={route(
                                'admin.barang-temuan.edit',
                                barang.id_barang,
                            )}
                            className="inline-flex items-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 dark:bg-[#f9e2af] dark:text-[#11111b] dark:hover:bg-[#fab387]"
                        >
                            Edit Barang
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className="inline-flex items-center rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2 text-sm font-semibold text-[#e11d48] transition hover:border-[#e11d48] hover:bg-rose-100 dark:border-[#f38ba8]/50 dark:bg-[#f38ba8]/15 dark:text-[#f38ba8] dark:hover:border-[#f38ba8] dark:hover:bg-[#f38ba8]/25"
                        >
                            Hapus
                        </button>
                    </div>
                </div>

                {/* Konten Utama 2 Kolom */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    {/* Kolom Kiri: Foto & Detail Barang */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 lg:col-span-3 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <div className="flex items-center justify-between border-b border-[#e6e9ef] pb-4 dark:border-[#313244]">
                            <div>
                                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Informasi Barang
                                </h2>
                                <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Data publik beserta ciri khusus privat untuk
                                    verifikasi klaim.
                                </p>
                            </div>
                            <span className="rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]">
                                Tampilan Admin
                            </span>
                        </div>

                        <FotoPreview barang={barang} />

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
                        </dl>

                        {/* Ciri Khusus Privat */}
                        <div className="rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] p-4 dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1d4ed8] dark:text-[#89b4fa]">
                                    Ciri Khusus Barang (Privat Admin)
                                </h3>
                                <span className="text-[11px] text-[#5c5f77] dark:text-[#a6adc8]">
                                    Disembunyikan dari katalog publik
                                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {barang?.ciri_khusus ||
                                    'Belum ada catatan ciri khusus.'}
                            </p>
                        </div>

                        {/* Tindak Lanjut (jika ada) */}
                        {(barang?.tindak_lanjut ||
                            barang?.tanggal_tindak_lanjut) && (
                            <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-[#f9e2af]">
                                    Catatan Tindak Lanjut
                                </h3>
                                <p className="mt-1.5 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang.tindak_lanjut || '-'}
                                </p>
                                {barang.tanggal_tindak_lanjut && (
                                    <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Tanggal tindak lanjut:{' '}
                                        {formatTanggal(
                                            barang.tanggal_tindak_lanjut,
                                        )}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Kolom Kanan: Data Penemu + Riwayat Klaim */}
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        {/* Kartu Penemu */}
                        <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                            <div className="border-b border-[#e6e9ef] pb-3 dark:border-[#313244]">
                                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Data Penemu (Privat)
                                </h2>
                                <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Bukti penyerahan barang temuan ke Pos
                                    Keamanan Gedung F Lantai 1.
                                </p>
                            </div>

                            <dl className="mt-4 space-y-3 text-sm">
                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Nama Penemu
                                    </dt>
                                    <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        {penemu?.nama_penemu || '-'}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Status Penemu
                                    </dt>
                                    <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        {penemu?.status_penemu || '-'}
                                    </dd>
                                </div>

                                {penemu?.nim && (
                                    <div>
                                        <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                            NIM Penemu
                                        </dt>
                                        <dd className="mt-1 font-mono text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {penemu.nim}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </section>

                        {/* Kartu Daftar Klaim untuk Barang Ini */}
                        <section className="flex flex-1 flex-col rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                            <div className="flex items-center justify-between border-b border-[#e6e9ef] pb-3 dark:border-[#313244]">
                                <div>
                                    <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Pengajuan Klaim Terkait
                                    </h2>
                                    <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Total {klaimList.length} klaim untuk
                                        barang ini.
                                    </p>
                                </div>
                                <Link
                                    href={route('admin.klaim.index')}
                                    className="text-xs font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                >
                                    Semua Klaim →
                                </Link>
                            </div>

                            {klaimList.length === 0 ? (
                                <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                                    <p className="text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Belum ada pengajuan klaim
                                    </p>
                                    <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        Klaim yang diajukan mahasiswa untuk
                                        barang ini akan muncul di sini.
                                    </p>
                                </div>
                            ) : (
                                <ul className="mt-4 space-y-3">
                                    {klaimList.map((klaim) => {
                                        const klaimBadge =
                                            statusKlaimBadgeMap[
                                                klaim.status_klaim
                                            ] ??
                                            'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]';

                                        return (
                                            <li
                                                key={klaim.id_klaim}
                                                className="rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-3.5 transition hover:border-[#ccd0da] dark:border-[#313244] dark:bg-[#1e1e2e]/70 dark:hover:border-[#45475a]"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="font-mono text-xs font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                                            {klaim.kode_klaim}
                                                        </p>
                                                        <p className="mt-0.5 text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                            {klaim.mahasiswa
                                                                ?.nama ||
                                                                klaim.nim_pengklaim}
                                                        </p>
                                                        <p className="font-mono text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                            {
                                                                klaim.nim_pengklaim
                                                            }
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${klaimBadge}`}
                                                    >
                                                        {klaim.status_klaim}
                                                    </span>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between border-t border-[#e6e9ef] pt-2.5 text-xs dark:border-[#313244]/80">
                                                    <span className="text-[#5c5f77] dark:text-[#a6adc8]">
                                                        {formatTanggal(
                                                            klaim.tanggal_klaim,
                                                        )}
                                                    </span>
                                                    <Link
                                                        href={route(
                                                            'admin.klaim.show',
                                                            klaim.id_klaim,
                                                        )}
                                                        className="font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                                    >
                                                        Periksa Klaim →
                                                    </Link>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            </div>

            {/* Modal Konfirmasi Hapus */}
            <Transition show={showDeleteModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => !deleting && setShowDeleteModal(false)}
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
                                        Hapus Barang Temuan?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                        Data barang{' '}
                                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {barang?.deskripsi_singkat}
                                        </span>{' '}
                                        akan dihapus permanen dari sistem.
                                    </p>

                                    {klaimList.length > 0 && (
                                        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                                            Barang ini sudah memiliki{' '}
                                            <span className="font-semibold">
                                                {klaimList.length} klaim
                                            </span>{' '}
                                            sehingga tidak bisa dihapus permanen.
                                            Ubah statusnya saja di halaman Edit.
                                        </div>
                                    )}

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowDeleteModal(false)
                                            }
                                            disabled={deleting}
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Batal
                                        </button>

                                        {klaimList.length > 0 ? (
                                            <Link
                                                href={route(
                                                    'admin.barang-temuan.edit',
                                                    barang.id_barang,
                                                )}
                                                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 dark:bg-[#f9e2af] dark:text-[#11111b] dark:hover:bg-[#fab387]"
                                            >
                                                Ubah Status di Edit
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleDelete}
                                                disabled={deleting}
                                                className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#11111b] dark:hover:bg-[#eba0ac]"
                                            >
                                                {deleting
                                                    ? 'Menghapus...'
                                                    : 'Ya, Hapus'}
                                            </button>
                                        )}
                                    </div>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </MainLayout>
    );
}
