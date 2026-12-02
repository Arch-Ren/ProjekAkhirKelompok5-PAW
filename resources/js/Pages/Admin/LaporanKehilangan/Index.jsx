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
                        <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                            Laporan Kehilangan
                        </h1>
                        <p className="mt-1 text-sm text-[#a6adc8]">
                            Kelola catatan laporan barang hilang dari mahasiswa dan civitas FILKOM.
                        </p>
                    </div>

                    <p className="text-xs text-[#a6adc8]">
                        Total:{' '}
                        <span className="font-semibold text-[#cdd6f4]">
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
                            className="w-full rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm text-[#cdd6f4] placeholder-[#6c7086] transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg border border-[#45475a] bg-[#313244] px-3.5 py-2 text-sm font-medium text-[#cdd6f4] transition hover:border-[#cba6f7]/50 hover:text-[#cba6f7]"
                        >
                            Cari
                        </button>
                        {activeQuery && (
                            <button
                                type="button"
                                onClick={handleResetSearch}
                                className="shrink-0 rounded-lg border border-[#313244] px-3 py-2 text-xs font-medium text-[#a6adc8] transition hover:bg-[#313244] hover:text-[#cdd6f4]"
                            >
                                Reset
                            </button>
                        )}
                    </form>

                    <Link
                        href={route('admin.laporan-kehilangan.create')}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-lg bg-[#cba6f7] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/60 focus:ring-offset-2 focus:ring-offset-[#1e1e2e] sm:self-auto"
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
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#313244] bg-[#181825] shadow-xl shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] divide-y divide-[#313244] text-left text-sm lg:min-w-0">
                            <thead className="bg-[#11111b]/60 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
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
                                <tbody className="divide-y divide-[#313244]/80 text-[#cdd6f4]">
                                    {items.map((item) => (
                                        <tr
                                            key={item.id_laporan}
                                            className="transition hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="font-medium text-[#cdd6f4]">
                                                    {item.nama_pelapor || '-'}
                                                </p>
                                                <p className="text-xs text-[#a6adc8]">
                                                    {item.kontak_pelapor || '-'}
                                                </p>
                                            </td>
                                            <td
                                                className="max-w-xs px-3 py-3 text-[#cdd6f4] sm:px-4 sm:py-3.5"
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
                                            <td className="whitespace-nowrap px-3 py-3 text-[#a6adc8] sm:px-4 sm:py-3.5">
                                                {item.perkiraan_lokasi || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
                                                {formatWaktu(
                                                    item.perkiraan_waktu,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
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
                                                        className="rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244]"
                                                    >
                                                        Detail
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            'admin.laporan-kehilangan.edit',
                                                            item.id_laporan,
                                                        )}
                                                        className="rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#f9e2af] transition hover:border-[#f9e2af]/50 hover:bg-[#313244]"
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
                                                        className="rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#f38ba8] transition hover:border-[#f38ba8]/50 hover:bg-[#313244]"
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
                        <div className="border-t border-[#313244]/80 px-6 py-14 text-center text-sm text-[#a6adc8]">
                            <p className="font-medium text-[#cdd6f4]">
                                {activeQuery
                                    ? `Tidak ada laporan kehilangan yang cocok dengan "${activeQuery}".`
                                    : 'Belum ada data laporan kehilangan.'}
                            </p>
                            <p className="mt-1 text-xs text-[#a6adc8]">
                                {activeQuery
                                    ? 'Coba kata kunci lain atau reset pencarian.'
                                    : 'Klik tombol "+ Baru" untuk mencatat laporan kehilangan pertama.'}
                            </p>
                            {activeQuery && (
                                <button
                                    type="button"
                                    onClick={handleResetSearch}
                                    className="mt-4 rounded-lg border border-[#45475a] px-3.5 py-1.5 text-xs font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                                >
                                    Tampilkan Semua
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser tabel di layar kecil saat ada data */}
                    {items.length > 0 && (
                        <div className="border-t border-[#313244]/60 px-4 py-2 text-center text-[11px] text-[#6c7086] lg:hidden">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {laporan?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#313244] bg-[#11111b]/40 px-4 py-3 sm:flex-row">
                            <p className="text-xs text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {laporan.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {laporan.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#cdd6f4]">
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
                                                className="cursor-not-allowed rounded-lg border border-[#313244] px-3 py-1.5 text-xs text-[#6c7086]"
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
                                                    ? 'border-[#cba6f7] bg-[#cba6f7] text-[#11111b]'
                                                    : 'border-[#313244] bg-[#181825] text-[#cdd6f4] hover:border-[#45475a] hover:bg-[#313244]'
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
                                            {deleteTarget?.nama_pelapor}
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
