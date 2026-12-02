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
                className="flex h-11 w-14 items-center justify-center rounded-lg border border-dashed border-[#ccd0da] bg-[#f8fafc] text-[#8c8fa1] dark:border-[#45475a] dark:bg-[#1e1e2e]/80 dark:text-[#6c7086]"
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
            className="h-11 w-14 rounded-lg border border-[#ccd0da] bg-[#f1f5f9] object-cover dark:border-[#313244] dark:bg-[#11111b]"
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
        [statusList[0]]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]',
        [statusList[1]]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]',
        [statusList[2]]:
            'border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]',
    };

    const getStatusBadge = (status) =>
        statusBadgeMap[status] ??
        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]';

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
                        <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                            Barang Temuan
                        </h1>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                            Kelola pencatatan barang temuan, ciri khusus privat,
                            data penemu, dan status penyimpanan pos keamanan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            Total:{' '}
                            <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {total}
                            </span>{' '}
                            barang
                        </p>
                        <Link
                            href={route('admin.barang-temuan.create')}
                            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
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
                            className="w-full rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 md:max-w-sm dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:placeholder-[#6c7086] dark:focus:border-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
                        />

                        {/* Filter Lokasi */}
                        <div className="relative shrink-0">
                            <Listbox
                                value={activeLokasi}
                                onChange={handleLokasiChange}
                            >
                                <ListboxButton className="inline-flex w-full min-w-[180px] items-center justify-between gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#bcc0cc] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 md:w-auto dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#45475a] dark:focus:ring-[#89b4fa]/50">
                                    <span className="truncate">
                                        <span className="text-[#5c5f77] dark:text-[#a6adc8]">
                                            Lokasi:{' '}
                                        </span>
                                        <span className="font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                            {activeLokasi || 'Semua'}
                                        </span>
                                    </span>
                                    <svg
                                        className="h-4 w-4 shrink-0 text-[#5c5f77] dark:text-[#a6adc8]"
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
                                    className="absolute left-0 top-full z-20 mt-2 max-h-64 w-56 origin-top-left overflow-y-auto rounded-xl border border-[#ccd0da] bg-white p-1.5 shadow-xl shadow-slate-900/10 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/60"
                                >
                                    <ListboxOption
                                        value=""
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#1e1e2e] transition data-[focus]:bg-[#f1f5f9] data-[selected]:bg-[#dbeafe] data-[selected]:text-[#1d4ed8] sm:text-sm dark:text-[#cdd6f4] dark:data-[focus]:bg-[#313244] dark:data-[selected]:bg-[#313244]/70 dark:data-[selected]:text-[#89b4fa]"
                                    >
                                        <span>Semua Lokasi</span>
                                        {activeLokasi === '' && (
                                            <span className="text-[#1e66f5] dark:text-[#89b4fa]">
                                                ✓
                                            </span>
                                        )}
                                    </ListboxOption>
                                    {lokasiList.map((lok) => (
                                        <ListboxOption
                                            key={lok}
                                            value={lok}
                                            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#1e1e2e] transition data-[focus]:bg-[#f1f5f9] data-[selected]:bg-[#dbeafe] data-[selected]:text-[#1d4ed8] sm:text-sm dark:text-[#cdd6f4] dark:data-[focus]:bg-[#313244] dark:data-[selected]:bg-[#313244]/70 dark:data-[selected]:text-[#89b4fa]"
                                        >
                                            <span className="truncate">
                                                {lok}
                                            </span>
                                            {activeLokasi === lok && (
                                                <span className="text-[#1e66f5] dark:text-[#89b4fa]">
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
                                <ListboxButton className="inline-flex w-full min-w-[180px] items-center justify-between gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#bcc0cc] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 md:w-auto dark:border-[#313244] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#45475a] dark:focus:ring-[#89b4fa]/50">
                                    <span className="truncate">
                                        <span className="text-[#5c5f77] dark:text-[#a6adc8]">
                                            Status:{' '}
                                        </span>
                                        <span className="font-semibold text-[#1e66f5] dark:text-[#89b4fa]">
                                            {activeStatus || 'Semua'}
                                        </span>
                                    </span>
                                    <svg
                                        className="h-4 w-4 shrink-0 text-[#5c5f77] dark:text-[#a6adc8]"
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
                                    className="absolute left-0 top-full z-20 mt-2 w-56 origin-top-left rounded-xl border border-[#ccd0da] bg-white p-1.5 shadow-xl shadow-slate-900/10 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/60"
                                >
                                    <ListboxOption
                                        value=""
                                        className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#1e1e2e] transition data-[focus]:bg-[#f1f5f9] data-[selected]:bg-[#dbeafe] data-[selected]:text-[#1d4ed8] sm:text-sm dark:text-[#cdd6f4] dark:data-[focus]:bg-[#313244] dark:data-[selected]:bg-[#313244]/70 dark:data-[selected]:text-[#89b4fa]"
                                    >
                                        <span>Semua Status</span>
                                        {activeStatus === '' && (
                                            <span className="text-[#1e66f5] dark:text-[#89b4fa]">
                                                ✓
                                            </span>
                                        )}
                                    </ListboxOption>
                                    {statusList.map((st) => (
                                        <ListboxOption
                                            key={st}
                                            value={st}
                                            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#1e1e2e] transition data-[focus]:bg-[#f1f5f9] data-[selected]:bg-[#dbeafe] data-[selected]:text-[#1d4ed8] sm:text-sm dark:text-[#cdd6f4] dark:data-[focus]:bg-[#313244] dark:data-[selected]:bg-[#313244]/70 dark:data-[selected]:text-[#89b4fa]"
                                        >
                                            <span>{st}</span>
                                            {activeStatus === st && (
                                                <span className="text-[#1e66f5] dark:text-[#89b4fa]">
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
                                className="shrink-0 rounded-lg border border-[#ccd0da] bg-white px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/50 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa]"
                            >
                                Cari
                            </button>

                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="shrink-0 rounded-lg border border-[#ccd0da] px-3 py-2 text-xs font-medium text-[#5c5f77] transition hover:bg-[#e6e9ef] hover:text-[#1e1e2e] dark:border-[#313244] dark:text-[#a6adc8] dark:hover:bg-[#313244] dark:hover:text-[#cdd6f4]"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Tabel Barang Temuan Admin */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#ccd0da] bg-white shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] divide-y divide-[#ccd0da] text-left text-sm xl:min-w-0 dark:divide-[#313244]">
                            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:bg-[#11111b]/60 dark:text-[#a6adc8]">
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
                                <tbody className="divide-y divide-[#e6e9ef] text-[#1e1e2e] dark:divide-[#313244]/80 dark:text-[#cdd6f4]">
                                    {items.map((item, index) => (
                                        <tr
                                            key={item.id_barang}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a6adc8]">
                                                {(currentPage - 1) * perPage +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <FotoThumbnail item={item} />
                                            </td>
                                            <td className="max-w-sm px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="line-clamp-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                    {item.deskripsi_singkat ||
                                                        '-'}
                                                </p>
                                                {item.ciri_khusus && (
                                                    <p className="mt-0.5 line-clamp-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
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
                                                        className="mt-1 inline-flex items-center rounded border border-[#1e66f5]/30 bg-[#eff6ff] px-1.5 py-0.5 text-[11px] font-medium text-[#1d4ed8] transition hover:bg-[#dbeafe] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa] dark:hover:bg-[#89b4fa]/20"
                                                    >
                                                        {item.klaim_count} klaim
                                                        terkait
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#1e1e2e] sm:px-4 sm:py-3.5 dark:text-[#cdd6f4]">
                                                {item.lokasi_ditemukan || '-'}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="text-xs font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                    {item.penemu?.nama_penemu ||
                                                        '-'}
                                                </p>
                                                <p className="text-[11px] text-[#5c5f77] dark:text-[#a6adc8]">
                                                    {item.penemu
                                                        ?.status_penemu || '-'}
                                                    {item.penemu?.nim
                                                        ? ` • ${item.penemu.nim}`
                                                        : ''}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a6adc8]">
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
                                                        className="inline-flex items-center rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#2563eb] transition hover:border-[#2563eb]/40 hover:bg-[#eff6ff] dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#89b4fa] dark:hover:border-[#89b4fa]/50 dark:hover:bg-[#313244]"
                                                    >
                                                        Detail
                                                    </Link>
                                                    <Link
                                                        href={route(
                                                            'admin.barang-temuan.edit',
                                                            item.id_barang,
                                                        )}
                                                        className="inline-flex items-center rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-amber-700 transition hover:border-amber-500/40 hover:bg-amber-50 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f9e2af] dark:hover:border-[#f9e2af]/50 dark:hover:bg-[#313244]"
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
                                                        className="inline-flex items-center rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#e11d48] transition hover:border-[#e11d48]/40 hover:bg-[#ffe4e6]/70 dark:border-[#45475a] dark:bg-[#313244]/60 dark:text-[#f38ba8] dark:hover:border-[#f38ba8]/50 dark:hover:bg-[#313244]"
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
                                {hasActiveFilter
                                    ? 'Tidak ada barang temuan yang cocok dengan filter.'
                                    : 'Belum ada data barang temuan.'}
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                {hasActiveFilter
                                    ? 'Ubah kata kunci pencarian atau reset filter untuk melihat semua barang.'
                                    : 'Klik "+ Catat Barang" untuk menambahkan barang temuan pertama.'}
                            </p>
                            {hasActiveFilter && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="mt-4 rounded-lg border border-[#ccd0da] px-3.5 py-1.5 text-xs font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser di layar kecil */}
                    {items.length > 0 && (
                        <div className="border-t border-[#e6e9ef] px-4 py-2 text-center text-[11px] text-[#8c8fa1] xl:hidden dark:border-[#313244]/60 dark:text-[#6c7086]">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {barang?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#ccd0da] bg-[#f8fafc] px-4 py-3 sm:flex-row dark:border-[#313244] dark:bg-[#11111b]/40">
                            <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {barang.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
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
                                        Anda akan menghapus permanen data barang{' '}
                                        <span className="font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                            {deleteTarget?.deskripsi_singkat}
                                        </span>{' '}
                                        beserta foto yang tersimpan.
                                    </p>

                                    {(deleteTarget?.klaim_count ?? 0) > 0 && (
                                        <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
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
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Batal
                                        </button>
                                        {(deleteTarget?.klaim_count ?? 0) > 0 ? (
                                            <Link
                                                href={route(
                                                    'admin.barang-temuan.edit',
                                                    deleteTarget.id_barang,
                                                )}
                                                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 dark:bg-[#f9e2af] dark:text-[#11111b] dark:hover:bg-[#fab387]"
                                            >
                                                Ubah Status di Edit
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={confirmDelete}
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
