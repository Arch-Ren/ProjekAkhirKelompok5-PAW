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

export default function Show({ laporan }) {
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
                            Detail Laporan Kehilangan
                        </h1>
                        <p className="mt-1 text-xs text-[#a6adc8]">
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
                            className="rounded-lg border border-[#45475a] bg-[#313244] px-4 py-2 text-sm font-medium text-[#f9e2af] transition hover:border-[#f9e2af]/50"
                        >
                            Edit
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#f38ba8] transition hover:bg-[#313244]"
                        >
                            Hapus
                        </button>
                    </div>
                </div>

                {/* Card Detail */}
                <div className="rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Nama Pelapor
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-[#cdd6f4]">
                                {laporan.nama_pelapor || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Kontak Pelapor
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-[#cdd6f4]">
                                {laporan.kontak_pelapor || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Perkiraan Lokasi
                            </dt>
                            <dd className="mt-1 text-sm text-[#cdd6f4]">
                                {laporan.perkiraan_lokasi || '-'}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Perkiraan Waktu Hilang
                            </dt>
                            <dd className="mt-1 text-sm text-[#cdd6f4]">
                                {formatWaktu(laporan.perkiraan_waktu)}
                            </dd>
                        </div>

                        <div className="sm:col-span-2">
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Deskripsi Barang Hilang
                            </dt>
                            <dd className="mt-2 whitespace-pre-line rounded-xl border border-[#313244] bg-[#1e1e2e]/70 p-4 text-sm leading-relaxed text-[#cdd6f4]">
                                {laporan.deskripsi_barang_hilang || '-'}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Catatan integrasi Barang Temuan */}
                <div className="rounded-xl border border-dashed border-[#45475a] bg-[#181825]/60 px-4 py-3 text-xs text-[#a6adc8]">
                    Daftar barang temuan yang mirip akan ditampilkan di bawah ini setelah modul{' '}
                    <span className="font-medium text-[#cdd6f4]">
                        Barang Temuan
                    </span>{' '}
                    tersedia.
                </div>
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
                        <div className="fixed inset-0 bg-[#11111b]/75 backdrop-blur-sm" />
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
                                <DialogPanel className="w-full max-w-sm rounded-2xl border border-[#313244] bg-[#181825] p-6 text-[#cdd6f4] shadow-2xl shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#cdd6f4]">
                                        Hapus Laporan Kehilangan
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#a6adc8]">
                                        Yakin ingin menghapus laporan milik{' '}
                                        <span className="font-semibold text-[#cdd6f4]">
                                            {laporan.nama_pelapor}
                                        </span>
                                        ? Tindakan ini tidak dapat dibatalkan.
                                    </p>

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={closeDeleteModal}
                                            disabled={deleting}
                                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244] disabled:opacity-50"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="button"
                                            onClick={confirmDelete}
                                            disabled={deleting}
                                            className="rounded-lg bg-[#f38ba8] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#eba0ac] disabled:opacity-50"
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
