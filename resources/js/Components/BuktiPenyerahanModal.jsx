import { Fragment } from 'react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { formatWaktuLengkap } from '@/utils/dateTime';

export default function BuktiPenyerahanModal({ bukti, onClose }) {
    const isOpen = Boolean(bukti);
    const nomorBarang = bukti?.id_barang
        ? `BRG-${String(bukti.id_barang).padStart(5, '0')}`
        : '-';

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-md dark:bg-black/65 print:hidden" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto p-4 print:static print:overflow-visible print:p-0">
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
                            <DialogPanel className="glass-modal w-full max-w-lg overflow-hidden rounded-2xl border text-[#1e1e2e] dark:text-[#f5f5f5] print:max-w-none print:rounded-none print:border-gray-300 print:bg-white print:text-gray-900 print:shadow-none">
                                {/* Header Bukti Penyerahan */}
                                <div className="glass-thead border-b border-slate-900/[0.08] px-6 py-5 text-center dark:border-white/[0.08] print:border-b-2 print:border-gray-300 print:bg-white">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1] print:hidden">
                                        ✓ Pencatatan Berhasil
                                    </span>
                                    <DialogTitle className="mt-2 text-lg font-bold tracking-wide text-[#1e1e2e] dark:text-[#f5f5f5] print:text-gray-900">
                                        BUKTI PENYERAHAN BARANG TEMUAN
                                    </DialogTitle>
                                    <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3] print:text-gray-600">
                                        Pos Keamanan FILKOM UB — Gedung F Lantai 1
                                    </p>
                                </div>

                                {/* Detail Bukti */}
                                <div className="space-y-4 px-6 py-5 text-sm">
                                    <dl className="divide-y divide-slate-900/[0.07] dark:divide-white/[0.08]">
                                        <div className="grid grid-cols-3 gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                ID Barang
                                            </dt>
                                            <dd className="col-span-2 font-mono font-semibold text-[#1e66f5] dark:text-[#ff9e64]">
                                                {nomorBarang}{' '}
                                                <span className="text-xs font-normal text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    (#{bukti?.id_barang ?? '-'})
                                                </span>
                                            </dd>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                Deskripsi Singkat
                                            </dt>
                                            <dd className="col-span-2 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                {bukti?.deskripsi_singkat || '-'}
                                            </dd>
                                        </div>

                                        {bukti?.kategori && (
                                            <div className="grid grid-cols-3 gap-2 py-2.5">
                                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Kategori
                                                </dt>
                                                <dd className="col-span-2 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {bukti.kategori}
                                                </dd>
                                            </div>
                                        )}

                                        {bukti?.lokasi_ditemukan && (
                                            <div className="grid grid-cols-3 gap-2 py-2.5">
                                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Lokasi Ditemukan
                                                </dt>
                                                <dd className="col-span-2 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {bukti.lokasi_ditemukan}
                                                </dd>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-3 gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                Nama Penemu
                                            </dt>
                                            <dd className="col-span-2 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                {bukti?.nama_penemu || '-'}
                                            </dd>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                Status Penemu
                                            </dt>
                                            <dd className="col-span-2 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                {bukti?.status_penemu || '-'}
                                            </dd>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                Waktu Penyerahan
                                            </dt>
                                            <dd className="col-span-2 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                {formatWaktuLengkap(
                                                    bukti?.waktu_penyerahan,
                                                )}
                                            </dd>
                                        </div>

                                        <div className="grid grid-cols-3 items-center gap-2 py-2.5">
                                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                Status Barang
                                            </dt>
                                            <dd className="col-span-2">
                                                <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1]">
                                                    {bukti?.status_barang ||
                                                        'Tersimpan'}
                                                </span>
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                {/* Footer Aksi */}
                                <div className="flex items-center justify-end gap-3 border-t border-slate-900/[0.08] px-6 py-4 dark:border-white/[0.08] print:hidden">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                                    >
                                        Tutup
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                                    >
                                        <svg
                                            className="h-4 w-4 shrink-0"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            strokeWidth={1.8}
                                            stroke="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"
                                            />
                                        </svg>
                                        <span>Cetak Bukti</span>
                                    </button>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
