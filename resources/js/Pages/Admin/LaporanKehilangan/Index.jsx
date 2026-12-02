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
        month: 'short',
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
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed);
}

function formatPaginationLabel(label) {
    if (label.includes('Previous')) {
        return 'Sebelumnya';
    }

    if (label.includes('Next')) {
        return 'Berikutnya';
    }

    return label;
}

export default function Index({
    laporan = { data: [], links: [], total: 0, from: 0, to: 0, last_page: 1 },
    filters = { q: '' },
}) {
    const [search, setSearch] = useState(filters?.q ?? '');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const items = Array.isArray(laporan) ? laporan : (laporan?.data ?? []);
    const links = Array.isArray(laporan?.links) ? laporan.links : [];
    const total = laporan?.total ?? items.length;
    const activeQuery = filters?.q ?? '';

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = search.trim();

        router.get(
            route('admin.laporan-kehilangan.index'),
            trimmed ? { q: trimmed } : {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleResetSearch = () => {
        setSearch('');
        router.get(
            route('admin.laporan-kehilangan.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const closeDeleteModal = () => {
        if (!deleting) {
            setDeleteTarget(null);
        }
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(
            route('admin.laporan-kehilangan.destroy', deleteTarget.id_laporan),
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleting(false);
                    setDeleteTarget(null);
                },
            },
        );
    };

    return (
        <MainLayout title="Laporan Kehilangan">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Judul */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                            Laporan Kehilangan
                        </h1>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                            Kelola catatan laporan barang hilang dari mahasiswa dan civitas FILKOM.
                        </p>
                    </div>

                    <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                        Total:{' '}
                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                            {total}
                        </span>{' '}
                        laporan
                    </p>
                </div>

                {/* Toolbar: Pencarian di kiri & tombol + Baru sejajar di kanan */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <form
                        onSubmit={handleSearch}
                        className="flex w-full items-center gap-2 sm:max-w-md"
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama pelapor atau deskripsi barang..."
                            className="w-full rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:placeholder-[#6c7086] dark:focus:border-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/50 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa]"
                        >
                            Cari
                        </button>
                        {activeQuery && (
                            <button
                                type="button"
                                onClick={handleResetSearch}
                                className="shrink-0 rounded-lg border border-[#ccd0da] px-3 py-2 text-xs font-medium text-[#5c5f77] transition hover:bg-[#e6e9ef] hover:text-[#1e1e2e] dark:border-[#313244] dark:text-[#a6adc8] dark:hover:bg-[#313244] dark:hover:text-[#cdd6f4]"
                            >
                                Reset
                            </button>
                        )}
                    </form>

                    <Link
                        href={route('admin.laporan-kehilangan.create')}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-[#eff1f5] sm:self-auto dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec] dark:focus:ring-[#89b4fa]/60 dark:focus:ring-offset-[#1e1e2e]"
                    >
                        <span
                            aria-hidden="true"
                            className="text-base leading-none"
                        >
                            +
                        </span>
                        <span>Baru</span>
                    </Link>
                </div>

                {/* Tabel Laporan Kehilangan */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#ccd0da] bg-white shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] divide-y divide-[#ccd0da] text-left text-sm lg:min-w-0 dark:divide-[#313244]">
                            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:bg-[#11111b]/60 dark:text-[#a6adc8]">
                                <tr>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Pelapor
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Deskripsi Barang Hilang
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Perkiraan Lokasi
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Perkiraan Waktu
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Tanggal Lapor
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5"
                                    >
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            {items.length > 0 && (
                                <tbody className="divide-y divide-[#e6e9ef] text-[#1e1e2e] dark:divide-[#313244]/80 dark:text-[#cdd6f4]">
                                    {items.map((item) => (
                                        <tr
                                            key={item.id_laporan}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                    {item.nama_pelapor || '-'}
                                                </p>
                                                <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                    {item.kontak_pelapor || '-'}
                                                </p>
                                            </td>
                                            <td
                                                className="max-w-xs px-3 py-3 text-[#1e1e2e] sm:px-4 sm:py-3.5 dark:text-[#cdd6f4]"
                                                title={
                                                    item.deskripsi_barang_hilang ||
                                                    ''
                                                }
                                            >
                                                <p className="line-clamp-2">
                                                    {item.deskripsi_barang_hilang ||
                                                        '-'}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a6adc8]">
                                                {item.perkiraan_lokasi || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a6adc8]">
                                                {formatWaktu(
                                                    item.perkiraan_waktu,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a6adc8]">
                                                {formatTanggal(
                                                    item.tanggal_lapor,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5">
                                                <div className="inline-flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={route(
                                                            'admin.laporan-kehilangan.show',
                                                            item.id_laporan,
                                                        )}
                                                        className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#2563eb] transition hover:border-[#2563eb]/40 hover:bg-[#eff6ff] dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#89b4fa] dark:hover:border-[#89b4fa]/50 dark:hover:bg-[#313244]"
                                                    >
                                                        Detail
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            'admin.laporan-kehilangan.edit',
                                                            item.id_laporan,
                                                        )}
                                                        className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:border-amber-500/40 hover:bg-amber-50 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f9e2af] dark:hover:border-[#f9e2af]/50 dark:hover:bg-[#313244]"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleteTarget(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#e11d48] transition hover:border-[#e11d48]/40 hover:bg-[#ffe4e6]/70 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f38ba8] dark:hover:border-[#f38ba8]/50 dark:hover:bg-[#313244]"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            )}
                        </table>
                    </div>

                    {/* Empty State */}
                    {items.length === 0 && (
                        <div className="border-t border-[#e6e9ef] px-6 py-14 text-center text-sm text-[#5c5f77] dark:border-[#313244]/80 dark:text-[#a6adc8]">
                            <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {activeQuery
                                    ? `Tidak ada laporan kehilangan yang cocok dengan "${activeQuery}".`
                                    : 'Belum ada data laporan kehilangan.'}
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                {activeQuery
                                    ? 'Coba kata kunci lain atau reset pencarian.'
                                    : 'Klik tombol "+ Baru" untuk mencatat laporan kehilangan pertama.'}
                            </p>
                            {activeQuery && (
                                <button
                                    type="button"
                                    onClick={handleResetSearch}
                                    className="mt-4 rounded-lg border border-[#ccd0da] px-3.5 py-1.5 text-xs font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                >
                                    Tampilkan Semua
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser tabel di layar kecil saat ada data */}
                    {items.length > 0 && (
                        <div className="border-t border-[#e6e9ef] px-4 py-2 text-center text-[11px] text-[#8c8fa1] lg:hidden dark:border-[#313244]/60 dark:text-[#6c7086]">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {laporan?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#ccd0da] bg-[#f8fafc] px-4 py-3 sm:flex-row dark:border-[#313244] dark:bg-[#11111b]/40">
                            <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {laporan.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {laporan.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {total}
                                </span>{' '}
                                data
                            </p>

                            <nav
                                className="flex flex-wrap items-center gap-1"
                                aria-label="Paginasi"
                            >
                                {links.map((link, idx) => {
                                    const label = formatPaginationLabel(
                                        link.label,
                                    );

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={`${label}-${idx}`}
                                                className="cursor-not-allowed rounded-lg border border-[#e6e9ef] px-3 py-1.5 text-xs text-[#9ca0b0] dark:border-[#313244] dark:text-[#6c7086]"
                                            >
                                                {label}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={`${label}-${idx}`}
                                            href={link.url}
                                            preserveScroll
                                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                                link.active
                                                    ? 'border-[#1e66f5] bg-[#1e66f5] text-white dark:border-[#89b4fa] dark:bg-[#89b4fa] dark:text-[#11111b]'
                                                    : 'border-[#ccd0da] bg-white text-[#1e1e2e] hover:border-[#bcc0cc] hover:bg-[#e6e9ef] dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#45475a] dark:hover:bg-[#313244]'
                                            }`}
                                        >
                                            {label}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Konfirmasi Hapus */}
            <Transition show={Boolean(deleteTarget)} as={Fragment}>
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
                                            {deleteTarget?.nama_pelapor}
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
