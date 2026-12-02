import { Fragment, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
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

function FotoThumbnail({ item }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(item);

    if (!url || failed) {
        return (
            <div
                className="flex h-11 w-14 items-center justify-center rounded-lg border border-dashed border-[#45475a] bg-[#1e1e2e]/80 text-[#6c7086]"
                title={item?.foto_barang || 'Foto belum tersedia'}
            >
                <svg
                    className="h-5 w-5"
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
            className="h-11 w-14 rounded-lg border border-[#313244] bg-[#11111b] object-cover"
        />
    );
}

export default function Index({
    barang = {
        data: [],
        links: [],
        total: 0,
        from: 0,
        to: 0,
        current_page: 1,
        per_page: 10,
        last_page: 1,
    },
    filters = { q: '', status: '', lokasi: '' },
    statusList = [],
    lokasiList = [],
}) {
    const [search, setSearch] = useState(filters?.q ?? '');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const items = Array.isArray(barang) ? barang : (barang?.data ?? []);
    const links = Array.isArray(barang?.links) ? barang.links : [];
    const total = barang?.total ?? items.length;
    const currentPage = barang?.current_page ?? 1;
    const perPage = barang?.per_page ?? 10;

    const activeQuery = filters?.q ?? '';
    const activeStatus = filters?.status ?? '';
    const activeLokasi = filters?.lokasi ?? '';
    const hasActiveFilter = Boolean(activeQuery || activeStatus || activeLokasi);

    const statusBadgeMap = {
        [statusList[0]]: 'border-[#a6e3a1]/30 bg-[#a6e3a1]/10 text-[#a6e3a1]',
        [statusList[1]]: 'border-[#cba6f7]/30 bg-[#cba6f7]/10 text-[#cba6f7]',
        [statusList[2]]: 'border-[#f9e2af]/30 bg-[#f9e2af]/10 text-[#f9e2af]',
    };

    const getStatusBadge = (status) =>
        statusBadgeMap[status] ??
        'border-[#45475a] bg-[#313244] text-[#cdd6f4]';

    const applyFilters = (nextQuery, nextStatus, nextLokasi) => {
        const params = {};
        if (nextQuery) {
            params.q = nextQuery;
        }
        if (nextStatus) {
            params.status = nextStatus;
        }
        if (nextLokasi) {
            params.lokasi = nextLokasi;
        }

        router.get(route('admin.barang-temuan.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters(search.trim(), activeStatus, activeLokasi);
    };

    const handleStatusChange = (statusBaru) => {
        applyFilters(search.trim(), statusBaru, activeLokasi);
    };

    const handleLokasiChange = (lokasiBaru) => {
        applyFilters(search.trim(), activeStatus, lokasiBaru);
    };

    const handleReset = () => {
        setSearch('');
        applyFilters('', '', '');
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setDeleting(true);
        router.delete(
            route('admin.barang-temuan.destroy', deleteTarget.id_barang),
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
        <MainLayout title="Barang Temuan">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-4 sm:gap-6 sm:px-6 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Judul */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                            Barang Temuan
                        </h1>
                        <p className="mt-1 text-sm text-[#a6adc8]">
                            Kelola pencatatan barang temuan, ciri khusus privat,
                            data penemu, dan status penyimpanan pos keamanan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs text-[#a6adc8]">
                            Total:{' '}
                            <span className="font-semibold text-[#cdd6f4]">
                                {total}
                            </span>{' '}
                            barang
                        </p>
                        <Link
                            href={route('admin.barang-temuan.create')}
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#cba6f7] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe]"
                        >
                            <span>+ Catat Barang</span>
                        </Link>
                    </div>
                </div>

                {/* Toolbar: Pencarian & Filter */}
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <form
                        onSubmit={handleSearch}
                        className="flex w-full flex-col gap-2 md:flex-row md:flex-wrap md:items-center"
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari deskripsi barang, lokasi, atau nama penemu..."
                            className="w-full rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm text-[#cdd6f4] placeholder-[#6c7086] transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40 md:max-w-sm"
                        />

                        {/* Filter Lokasi */}
                        <div className="relative shrink-0">
                            <Listbox
                                value={activeLokasi}
                                onChange={handleLokasiChange}
                            >
                                <ListboxButton className="inline-flex w-full min-w-[180px] items-center justify-between gap-2 rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm font-medium text-[#cdd6f4] transition hover:border-[#45475a] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/50 md:w-auto">
                                    <span className="truncate">
                                        <span className="text-[#a6adc8]">
                                            Lokasi:{' '}
                                        </span>
                                        <span className="font-semibold text-[#cba6f7]">
                                            {activeLokasi || 'Semua'}
                                        </span>
                                    </span>
                                    <svg
                                        className="h-4 w-4 shrink-0 text-[#a6adc8]"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </ListboxButton>

                                <ListboxOptions
                                    transition
                                    className="absolute left-0 top-full z-20 mt-2 max-h-64 w-56 origin-top-left overflow-y-auto rounded-xl border border-[#313244] bg-[#181825] p-1.5 shadow-xl shadow-[#11111b]/60 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                                >
                                    <ListboxOption
                                        value=""
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                    >
                                        <span>Semua Lokasi</span>
                                        {activeLokasi === '' && (
                                            <span className="text-[#cba6f7]">
                                                ✓
                                            </span>
                                        )}
                                    </ListboxOption>
                                    {lokasiList.map((lok) => (
                                        <ListboxOption
                                            key={lok}
                                            value={lok}
                                            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                        >
                                            <span className="truncate">
                                                {lok}
                                            </span>
                                            {activeLokasi === lok && (
                                                <span className="text-[#cba6f7]">
                                                    ✓
                                                </span>
                                            )}
                                        </ListboxOption>
                                    ))}
                                </ListboxOptions>
                            </Listbox>
                        </div>

                        {/* Filter Status */}
                        <div className="relative shrink-0">
                            <Listbox
                                value={activeStatus}
                                onChange={handleStatusChange}
                            >
                                <ListboxButton className="inline-flex w-full min-w-[180px] items-center justify-between gap-2 rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm font-medium text-[#cdd6f4] transition hover:border-[#45475a] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/50 md:w-auto">
                                    <span className="truncate">
                                        <span className="text-[#a6adc8]">
                                            Status:{' '}
                                        </span>
                                        <span className="font-semibold text-[#cba6f7]">
                                            {activeStatus || 'Semua'}
                                        </span>
                                    </span>
                                    <svg
                                        className="h-4 w-4 shrink-0 text-[#a6adc8]"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </ListboxButton>

                                <ListboxOptions
                                    transition
                                    className="absolute left-0 top-full z-20 mt-2 w-56 origin-top-left rounded-xl border border-[#313244] bg-[#181825] p-1.5 shadow-xl shadow-[#11111b]/60 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                                >
                                    <ListboxOption
                                        value=""
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                    >
                                        <span>Semua Status</span>
                                        {activeStatus === '' && (
                                            <span className="text-[#cba6f7]">
                                                ✓
                                            </span>
                                        )}
                                    </ListboxOption>
                                    {statusList.map((st) => (
                                        <ListboxOption
                                            key={st}
                                            value={st}
                                            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                        >
                                            <span>{st}</span>
                                            {activeStatus === st && (
                                                <span className="text-[#cba6f7]">
                                                    ✓
                                                </span>
                                            )}
                                        </ListboxOption>
                                    ))}
                                </ListboxOptions>
                            </Listbox>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="submit"
                                className="shrink-0 rounded-lg border border-[#45475a] bg-[#313244] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:border-[#cba6f7]/50 hover:text-[#cba6f7]"
                            >
                                Cari
                            </button>

                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="shrink-0 rounded-lg border border-[#313244] px-3 py-2 text-xs font-medium text-[#a6adc8] transition hover:bg-[#313244] hover:text-[#cdd6f4]"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Tabel Barang Temuan Admin */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#313244] bg-[#181825] shadow-xl shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] divide-y divide-[#313244] text-left text-sm xl:min-w-0">
                            <thead className="bg-[#11111b]/60 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                <tr>
                                    <th className="w-12 whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        No
                                    </th>
                                    <th className="w-20 whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        Foto
                                    </th>
                                    <th className="px-3 py-3 sm:px-4 sm:py-3.5">
                                        Deskripsi &amp; Ciri Khusus
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        Lokasi
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        Penemu (Privat)
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        Waktu Ditemukan
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                        Status
                                    </th>
                                    <th className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            {items.length > 0 && (
                                <tbody className="divide-y divide-[#313244]/80 text-[#cdd6f4]">
                                    {items.map((item, index) => (
                                        <tr
                                            key={item.id_barang}
                                            className="transition hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
                                                {(currentPage - 1) * perPage +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <FotoThumbnail item={item} />
                                            </td>
                                            <td className="max-w-sm px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="line-clamp-1 font-medium text-[#cdd6f4]">
                                                    {item.deskripsi_singkat ||
                                                        '-'}
                                                </p>
                                                {item.ciri_khusus && (
                                                    <p className="mt-0.5 line-clamp-1 text-xs text-[#a6adc8]">
                                                        Ciri:{' '}
                                                        {item.ciri_khusus}
                                                    </p>
                                                )}
                                                {(item.klaim_count ?? 0) >
                                                    0 && (
                                                    <Link
                                                        href={route(
                                                            'admin.barang-temuan.show',
                                                            item.id_barang,
                                                        )}
                                                        className="mt-1 inline-flex items-center rounded border border-[#89b4fa]/30 bg-[#89b4fa]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#89b4fa] transition hover:bg-[#89b4fa]/20"
                                                    >
                                                        {item.klaim_count} klaim
                                                        terkait
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#cdd6f4] sm:px-4 sm:py-3.5">
                                                {item.lokasi_ditemukan || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="text-xs font-medium text-[#cdd6f4]">
                                                    {item.penemu?.nama_penemu ||
                                                        '-'}
                                                </p>
                                                <p className="text-[11px] text-[#a6adc8]">
                                                    {item.penemu
                                                        ?.status_penemu || '-'}
                                                    {item.penemu?.nim
                                                        ? ` • ${item.penemu.nim}`
                                                        : ''}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
                                                {formatWaktu(
                                                    item.waktu_ditemukan,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(
                                                        item.status_barang,
                                                    )}`}
                                                >
                                                    {item.status_barang || '-'}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5">
                                                <div className="inline-flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={route(
                                                            'admin.barang-temuan.show',
                                                            item.id_barang,
                                                        )}
                                                        className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244]"
                                                    >
                                                        Detail
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            'admin.barang-temuan.edit',
                                                            item.id_barang,
                                                        )}
                                                        className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#f9e2af] transition hover:border-[#f9e2af]/50 hover:bg-[#313244]"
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
                                                        className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#f38ba8] transition hover:border-[#f38ba8]/50 hover:bg-[#313244]"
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
                                {hasActiveFilter
                                    ? 'Tidak ada barang temuan yang cocok dengan filter.'
                                    : 'Belum ada data barang temuan.'}
                            </p>
                            <p className="mt-1 text-xs text-[#a6adc8]">
                                {hasActiveFilter
                                    ? 'Ubah kata kunci pencarian atau reset filter untuk melihat semua barang.'
                                    : 'Klik "+ Catat Barang" untuk menambahkan barang temuan pertama.'}
                            </p>
                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="mt-4 rounded-lg border border-[#45475a] px-3.5 py-1.5 text-xs font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser di layar kecil */}
                    {items.length > 0 && (
                        <div className="border-t border-[#313244]/60 px-4 py-2 text-center text-[11px] text-[#6c7086] xl:hidden">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {barang?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#313244] bg-[#11111b]/40 px-4 py-3 sm:flex-row">
                            <p className="text-xs text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {barang.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {barang.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {total}
                                </span>{' '}
                                barang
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

            {/* Modal Konfirmasi Hapus Barang */}
            <Transition show={Boolean(deleteTarget)} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => !deleting && setDeleteTarget(null)}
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
                                <DialogPanel className="w-full max-w-md rounded-2xl border border-[#313244] bg-[#181825] p-6 text-[#cdd6f4] shadow-2xl shadow-[#11111b]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#cdd6f4]">
                                        Hapus Barang Temuan?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#a6adc8]">
                                        Anda akan menghapus permanen data barang{' '}
                                        <span className="font-semibold text-[#cdd6f4]">
                                            {deleteTarget?.deskripsi_singkat}
                                        </span>{' '}
                                        beserta foto yang tersimpan.
                                    </p>

                                    {(deleteTarget?.klaim_count ?? 0) > 0 && (
                                        <div className="mt-3 rounded-xl border border-[#f9e2af]/30 bg-[#f9e2af]/10 p-3 text-xs text-[#f9e2af]">
                                            Barang ini sudah memiliki{' '}
                                            <span className="font-semibold">
                                                {deleteTarget.klaim_count} klaim
                                            </span>{' '}
                                            sehingga tidak bisa dihapus permanen.
                                            Ubah status barang melalui halaman
                                            Edit.
                                        </div>
                                    )}

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDeleteTarget(null)
                                            }
                                            disabled={deleting}
                                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244] disabled:opacity-50"
                                        >
                                            Batal
                                        </button>
                                        {(deleteTarget?.klaim_count ?? 0) > 0 ? (
                                            <Link
                                                href={route(
                                                    'admin.barang-temuan.edit',
                                                    deleteTarget.id_barang,
                                                )}
                                                className="rounded-lg bg-[#f9e2af] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#fab387]"
                                            >
                                                Ubah Status di Edit
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={confirmDelete}
                                                disabled={deleting}
                                                className="rounded-lg bg-[#f38ba8] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#eba0ac] disabled:opacity-50"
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
