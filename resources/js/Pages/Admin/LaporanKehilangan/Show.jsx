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

function formatTanggal(value) {
    if (!value) {
        return '-';
    }

    // Laravel kirim ISO UTC ("...Z") padahal nilai DB = jam lokal; buang zona agar tidak geser +7 jam
    const parsed = new Date(String(value).slice(0, 19));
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

    // Laravel kirim ISO UTC ("...Z") padahal nilai DB = jam lokal; buang zona agar tidak geser +7 jam
    const parsed = new Date(String(value).slice(0, 19));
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

function resolveFotoUrl(item) {
    if (item?.foto_url) {
        return item.foto_url;
    }

    const path = item?.foto_barang;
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

function SimilarThumb({ item }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(item);

    if (!url || failed) {
        return (
            <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] text-[#8c8fa1] dark:border-[#45475a] dark:bg-[#1e1e2e]/80 dark:text-[#6c7086]">
                <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.6}
                    stroke="currentColor"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                </svg>
            </div>
        );
    }

    return (
        <img
            src={url}
            alt={item?.deskripsi_singkat || 'Foto barang temuan'}
            onError={() => setFailed(true)}
            className="h-16 w-20 shrink-0 rounded-xl border border-[#ccd0da] bg-[#f8fafc] object-cover dark:border-[#313244] dark:bg-[#11111b]"
        />
    );
}

export default function Show({ laporan, barangMirip = [] }) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const closeDeleteModal = () => {
        if (!deleting) {
            setShowDeleteModal(false);
        }
    };

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(
            route('admin.laporan-kehilangan.destroy', laporan.id_laporan),
            {
                onFinish: () => {
                    setDeleting(false);
                    setShowDeleteModal(false);
                },
            },
        );
    };

    return (
        <MainLayout title="Detail Laporan Kehilangan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <Link
                            href={route('admin.laporan-kehilangan.index')}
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
                            <span>Kembali ke Daftar Laporan</span>
                        </Link>

                        <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                            Detail Laporan Kehilangan
                        </h1>
                        <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            ID Laporan #{laporan.id_laporan} • Dilaporkan pada{' '}
                            {formatTanggal(laporan.tanggal_lapor)}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route(
                                'admin.laporan-kehilangan.edit',
                                laporan.id_laporan,
                            )}
                            className="rounded-lg border border-[#ccd0da] bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:border-amber-500/40 hover:bg-amber-50 dark:border-[#45475a] dark:bg-[#313244] dark:text-[#f9e2af] dark:hover:border-[#f9e2af]/50 dark:hover:bg-[#313244]"
                        >
                            Edit
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className="rounded-lg border border-[#ccd0da] bg-white px-4 py-2 text-sm font-medium text-[#e11d48] transition hover:border-[#e11d48]/40 hover:bg-[#ffe4e6]/70 dark:border-[#45475a] dark:bg-transparent dark:text-[#f38ba8] dark:hover:border-[#45475a] dark:hover:bg-[#313244]"
                        >
                            Hapus
                        </button>
                    </div>
                </div>

                {/* Card Detail */}
                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Nama Pelapor
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {laporan.nama_pelapor || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Kontak Pelapor
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {laporan.kontak_pelapor || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Perkiraan Lokasi
                            </dt>
                            <dd className="mt-1 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {laporan.perkiraan_lokasi || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Perkiraan Waktu Hilang
                            </dt>
                            <dd className="mt-1 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {formatWaktu(laporan.perkiraan_waktu)}
                            </dd>
                        </div>

                        <div className="sm:col-span-2">
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Deskripsi Barang Hilang
                            </dt>
                            <dd className="mt-2 whitespace-pre-line rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-4 text-sm leading-relaxed text-[#1e1e2e] dark:border-[#313244] dark:bg-[#1e1e2e]/70 dark:text-[#cdd6f4]">
                                {laporan.deskripsi_barang_hilang || '-'}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Daftar Barang Temuan yang Mirip (Tersimpan) */}
                <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <div className="flex flex-col gap-2 border-b border-[#e6e9ef] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#313244]">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Barang Temuan yang Mirip (Tersimpan)
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Pencocokan otomatis berdasarkan kata kunci
                                deskripsi/ciri khusus dan perkiraan lokasi
                                kehilangan.
                            </p>
                        </div>
                        <Link
                            href={route('admin.barang-temuan.index')}
                            className="shrink-0 text-xs font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#cba6f7] dark:hover:text-[#b4befe]"
                        >
                            Lihat Semua Barang Temuan →
                        </Link>
                    </div>

                    {barangMirip.length === 0 ? (
                        <div className="py-8 text-center">
                            <p className="text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Belum ada barang temuan yang mirip
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Tidak ditemukan barang berstatus Tersimpan yang
                                cocok dengan deskripsi maupun perkiraan lokasi
                                laporan ini.
                            </p>
                        </div>
                    ) : (
                        <ul className="mt-4 space-y-3">
                            {barangMirip.map((item) => (
                                <li
                                    key={item.id_barang}
                                    className="flex flex-col gap-4 rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-4 transition hover:border-[#ccd0da] sm:flex-row sm:items-center sm:justify-between dark:border-[#313244] dark:bg-[#1e1e2e]/70 dark:hover:border-[#45475a]"
                                >
                                    <div className="flex items-start gap-3.5">
                                        <SimilarThumb item={item} />
                                        <div className="min-w-0 space-y-1">
                                            <p className="text-sm font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                {item.deskripsi_singkat}
                                            </p>
                                            {item.ciri_khusus && (
                                                <p className="line-clamp-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                    Ciri khusus (privat):{' '}
                                                    {item.ciri_khusus}
                                                </p>
                                            )}
                                            <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                Lokasi:{' '}
                                                <span className="text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                    {item.lokasi_ditemukan}
                                                </span>{' '}
                                                •{' '}
                                                {formatWaktu(
                                                    item.waktu_ditemukan,
                                                )}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                {item.cocok_lokasi && (
                                                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]">
                                                        Lokasi cocok
                                                    </span>
                                                )}
                                                {(item.kata_cocok ?? []).map(
                                                    (kata) => (
                                                        <span
                                                            key={kata}
                                                            className="rounded-full border border-[#1e66f5]/30 bg-[#1e66f5]/10 px-2 py-0.5 text-[11px] font-medium text-[#1d4ed8] dark:border-[#cba6f7]/30 dark:bg-[#cba6f7]/10 dark:text-[#cba6f7]"
                                                        >
                                                            Kata: {kata}
                                                        </span>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Link
                                        href={route(
                                            'admin.barang-temuan.show',
                                            item.id_barang,
                                        )}
                                        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-xs font-medium text-[#2563eb] transition hover:border-[#2563eb]/40 hover:bg-[#eff6ff] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#89b4fa] dark:hover:border-[#89b4fa]/60 dark:hover:text-[#b4befe]"
                                    >
                                        Detail Barang →
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            {/* Modal Konfirmasi Hapus */}
            <Transition show={showDeleteModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={closeDeleteModal}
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
                                <DialogPanel className="w-full max-w-sm rounded-2xl border border-[#ccd0da] bg-white p-6 text-[#1e1e2e] shadow-2xl shadow-slate-900/20 dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        Hapus Laporan Kehilangan
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                        Yakin ingin menghapus laporan milik{' '}
                                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {laporan.nama_pelapor}
                                        </span>
                                        ? Tindakan ini tidak dapat dibatalkan.
                                    </p>

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={closeDeleteModal}
                                            disabled={deleting}
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="button"
                                            onClick={confirmDelete}
                                            disabled={deleting}
                                            className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#11111b] dark:hover:bg-[#eba0ac]"
                                        >
                                            {deleting ? 'Menghapus...' : 'Hapus'}
                                        </button>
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
