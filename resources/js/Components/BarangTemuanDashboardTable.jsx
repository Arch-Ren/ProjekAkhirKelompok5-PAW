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

function formatWaktuLengkap(value) {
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

function formatPaginationLabel(label) {
    if (label.includes('Previous')) {
        return 'Sebelumnya';
    }

    if (label.includes('Next')) {
        return 'Berikutnya';
    }

    return label;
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

function FotoThumbnail({ path, alt }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(path);

    if (!url || failed) {
        return (
            <div
                className="flex h-11 w-14 items-center justify-center rounded-lg border border-dashed border-[#45475a] bg-[#1e1e2e]/80 text-[#6c7086]"
                title={path || 'Foto belum tersedia'}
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
            alt={alt}
            onError={() => setFailed(true)}
            className="h-11 w-14 rounded-lg border border-[#313244] bg-[#11111b] object-cover"
        />
    );
}

function ModalFotoPreview({ path, alt }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(path);

    if (!url || failed) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#45475a] bg-[#1e1e2e]/70 px-4 py-8 text-center">
                <svg
                    className="h-8 w-8 text-[#6c7086]"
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
                <p className="mt-2 text-xs font-medium text-[#a6adc8]">
                    Pratinjau foto barang belum tersedia di storage.
                </p>
                {path && (
                    <p className="mt-1 break-all font-mono text-[11px] text-[#6c7086]">
                        {path}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-[#313244] bg-[#11111b]">
            <img
                src={url}
                alt={alt}
                onError={() => setFailed(true)}
                className="max-h-60 w-full object-contain"
            />
        </div>
    );
}

export default function BarangTemuanDashboardTable({
    baseUrl = '/',
    barangTemuan = {
        data: [],
        links: [],
        total: 0,
        from: 0,
        to: 0,
        current_page: 1,
        per_page: 10,
        last_page: 1,
    },
    lokasiOptions = [],
    filters = { q: '', lokasi: '', tanggal: '' },
}) {
    const [search, setSearch] = useState(filters?.q ?? '');
    const [tanggal, setTanggal] = useState(filters?.tanggal ?? '');
    const [selectedItem, setSelectedItem] = useState(null);

    const items = Array.isArray(barangTemuan)
        ? barangTemuan
        : (barangTemuan?.data ?? []);
    const links = Array.isArray(barangTemuan?.links) ? barangTemuan.links : [];
    const total = barangTemuan?.total ?? items.length;
    const currentPage = barangTemuan?.current_page ?? 1;
    const perPage = barangTemuan?.per_page ?? 10;
    const activeQuery = filters?.q ?? '';
    const activeLokasi = filters?.lokasi ?? '';
    const activeTanggal = filters?.tanggal ?? '';
    const hasActiveFilter = Boolean(
        activeQuery || activeLokasi || activeTanggal,
    );

    const applyFilters = (nextQuery, nextLokasi, nextTanggal = tanggal) => {
        const params = {};
        if (nextQuery) {
            params.q = nextQuery;
        }
        if (nextLokasi) {
            params.lokasi = nextLokasi;
        }
        if (nextTanggal) {
            params.tanggal = nextTanggal;
        }

        router.get(baseUrl, params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters(search.trim(), activeLokasi);
    };

    const handleLokasiChange = (lokasiBaru) => {
        applyFilters(search.trim(), lokasiBaru);
    };

    const handleTanggalChange = (tanggalBaru) => {
        setTanggal(tanggalBaru);
        applyFilters(search.trim(), activeLokasi, tanggalBaru);
    };

    const handleReset = () => {
        setSearch('');
        setTanggal('');
        applyFilters('', '', '');
    };

    return (
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-4 sm:gap-6 sm:px-6 lg:px-8 xl:px-6 2xl:px-8">
            {/* Baris Judul */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Katalog Barang Temuan
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Daftar barang temuan yang tersimpan di Pos Keamanan
                        FILKOM UB (Gedung F Lantai 1). Klik{' '}
                        <span className="font-medium text-[#cba6f7]">
                            Ajukan Klaim
                        </span>{' '}
                        jika barang adalah milik Anda.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <p className="text-xs text-[#a6adc8]">
                        Total:{' '}
                        <span className="font-semibold text-[#cdd6f4]">
                            {total}
                        </span>{' '}
                        barang tersimpan
                    </p>
                    <Link
                        href={route('klaim.cek')}
                        className="inline-flex shrink-0 items-center rounded-lg border border-[#45475a] bg-[#313244] px-3.5 py-2 text-xs font-medium text-[#cdd6f4] transition hover:border-[#cba6f7]/60 hover:text-[#cba6f7] sm:text-sm"
                    >
                        Cek Status Klaim
                    </Link>
                </div>
            </div>

            {/* Toolbar: Pencarian & Filter Lokasi */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <form
                    onSubmit={handleSearch}
                    className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:max-w-2xl"
                >
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari deskripsi barang atau lokasi ditemukan..."
                        className="w-full rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm text-[#cdd6f4] placeholder-[#6c7086] transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40"
                    />

                    {/* Dropdown Filter Lokasi */}
                    <div className="relative shrink-0">
                        <Listbox
                            value={activeLokasi}
                            onChange={handleLokasiChange}
                        >
                            <ListboxButton className="inline-flex w-full min-w-[190px] items-center justify-between gap-2 rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm font-medium text-[#cdd6f4] transition hover:border-[#45475a] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/50 sm:w-auto">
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
                                    className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                >
                                    <span>Semua Lokasi</span>
                                    {activeLokasi === '' && (
                                        <svg
                                            className="h-4 w-4 text-[#cba6f7]"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                </ListboxOption>

                                {lokasiOptions.map((lok) => (
                                    <ListboxOption
                                        key={lok}
                                        value={lok}
                                        className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                    >
                                        <span className="truncate">{lok}</span>
                                        {activeLokasi === lok && (
                                            <svg
                                                className="h-4 w-4 shrink-0 text-[#cba6f7]"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        )}
                                    </ListboxOption>
                                ))}
                            </ListboxOptions>
                        </Listbox>
                    </div>

                    {/* Filter Tanggal Ditemukan */}
                    <input
                        type="date"
                        value={tanggal}
                        max={new Date().toLocaleDateString('en-CA')}
                        onChange={(e) => handleTanggalChange(e.target.value)}
                        aria-label="Filter tanggal ditemukan"
                        title="Filter tanggal ditemukan"
                        className="w-full shrink-0 rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-sm text-[#cdd6f4] transition [color-scheme:dark] focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40 sm:w-auto"
                    />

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

                <p className="text-xs text-[#a6adc8]">
                    Data penemu &amp; ciri khusus disembunyikan untuk verifikasi
                    kepemilikan.
                </p>
            </div>

            {/* Tabel Barang Temuan Publik */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#313244] bg-[#181825] shadow-xl shadow-[#11111b]/40">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] divide-y divide-[#313244] text-left text-sm lg:min-w-0">
                        <thead className="bg-[#11111b]/60 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                            <tr>
                                <th
                                    scope="col"
                                    className="w-14 whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                >
                                    No
                                </th>
                                <th
                                    scope="col"
                                    className="w-24 whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                >
                                    Foto
                                </th>
                                <th
                                    scope="col"
                                    className="px-3 py-3 sm:px-4 sm:py-3.5"
                                >
                                    Deskripsi Barang Temuan
                                </th>
                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                >
                                    Lokasi Ditemukan
                                </th>
                                <th
                                    scope="col"
                                    className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                >
                                    Waktu Ditemukan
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
                                            <FotoThumbnail
                                                path={item.foto_barang}
                                                alt={
                                                    item.deskripsi_singkat ||
                                                    'Barang temuan'
                                                }
                                            />
                                        </td>
                                        <td className="max-w-md px-3 py-3 font-medium text-[#cdd6f4] sm:px-4 sm:py-3.5">
                                            <p className="line-clamp-2">
                                                {item.deskripsi_singkat || '-'}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-[#a6adc8] sm:px-4 sm:py-3.5">
                                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#313244] bg-[#1e1e2e] px-2.5 py-1 text-xs text-[#cdd6f4]">
                                                <svg
                                                    className="h-3.5 w-3.5 shrink-0 text-[#cba6f7]"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    strokeWidth={1.8}
                                                    stroke="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                                                    />
                                                </svg>
                                                <span>
                                                    {item.lokasi_ditemukan ||
                                                        '-'}
                                                </span>
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
                                            {formatWaktu(item.waktu_ditemukan)}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5">
                                            <div className="inline-flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedItem(item)
                                                    }
                                                    className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244]"
                                                >
                                                    Detail
                                                </button>
                                                <Link
                                                    href={route(
                                                        'klaim.create',
                                                        item.id_barang,
                                                    )}
                                                    className="inline-flex items-center rounded-md bg-[#cba6f7] px-2.5 py-1 text-xs font-semibold text-[#11111b] transition hover:bg-[#b4befe]"
                                                >
                                                    Ajukan Klaim
                                                </Link>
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
                                ? 'Tidak ada barang temuan yang cocok dengan pencarian/filter.'
                                : 'Belum ada data barang temuan yang tersimpan.'}
                        </p>
                        <p className="mt-1 text-xs text-[#a6adc8]">
                            {hasActiveFilter
                                ? 'Coba ubah kata kunci, tanggal, atau pilih Semua Lokasi.'
                                : 'Barang temuan yang dicatat oleh petugas keamanan akan tampil di sini.'}
                        </p>
                        {hasActiveFilter && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="mt-4 rounded-lg border border-[#45475a] px-3.5 py-1.5 text-xs font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                            >
                                Tampilkan Semua
                            </button>
                        )}
                    </div>
                )}

                {/* Petunjuk geser tabel di layar kecil */}
                {items.length > 0 && (
                    <div className="border-t border-[#313244]/60 px-4 py-2 text-center text-[11px] text-[#6c7086] lg:hidden">
                        Geser tabel ke samping untuk melihat seluruh kolom.
                    </div>
                )}

                {/* Footer Paginasi */}
                {barangTemuan?.last_page > 1 && links.length > 0 && (
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#313244] bg-[#11111b]/40 px-4 py-3 sm:flex-row">
                        <p className="text-xs text-[#a6adc8]">
                            Menampilkan{' '}
                            <span className="font-medium text-[#cdd6f4]">
                                {barangTemuan.from ?? 0}
                            </span>{' '}
                            sampai{' '}
                            <span className="font-medium text-[#cdd6f4]">
                                {barangTemuan.to ?? 0}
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
                                const label = formatPaginationLabel(link.label);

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

            {/* Modal Detail Publik Barang Temuan (tanpa ciri_khusus & penemu) */}
            <Transition show={Boolean(selectedItem)} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => setSelectedItem(null)}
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
                                <DialogPanel className="w-full max-w-lg rounded-2xl border border-[#313244] bg-[#181825] p-6 text-[#cdd6f4] shadow-2xl shadow-[#11111b]/70">
                                    <div className="flex items-start justify-between gap-4 border-b border-[#313244] pb-4">
                                        <div>
                                            <DialogTitle className="text-lg font-semibold text-[#cdd6f4]">
                                                Detail Barang Temuan
                                            </DialogTitle>
                                            <p className="mt-0.5 text-xs text-[#a6adc8]">
                                                Informasi publik barang temuan #
                                                {selectedItem?.id_barang}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedItem(null)
                                            }
                                            className="rounded-lg p-1.5 text-[#a6adc8] transition hover:bg-[#313244] hover:text-[#cdd6f4]"
                                            aria-label="Tutup modal"
                                        >
                                            <svg
                                                className="h-5 w-5"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                            >
                                                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                                            </svg>
                                        </button>
                                    </div>

                                    {selectedItem && (
                                        <div className="mt-5 space-y-4">
                                            <ModalFotoPreview
                                                path={selectedItem.foto_barang}
                                                alt={
                                                    selectedItem.deskripsi_singkat ||
                                                    'Foto barang temuan'
                                                }
                                            />

                                            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                                <div className="sm:col-span-2">
                                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                                        Deskripsi Singkat
                                                    </dt>
                                                    <dd className="mt-1 font-medium text-[#cdd6f4]">
                                                        {selectedItem.deskripsi_singkat ||
                                                            '-'}
                                                    </dd>
                                                </div>

                                                <div>
                                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                                        Lokasi Ditemukan
                                                    </dt>
                                                    <dd className="mt-1 text-[#cdd6f4]">
                                                        {selectedItem.lokasi_ditemukan ||
                                                            '-'}
                                                    </dd>
                                                </div>

                                                <div>
                                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                                        Waktu Ditemukan
                                                    </dt>
                                                    <dd className="mt-1 text-[#cdd6f4]">
                                                        {formatWaktuLengkap(
                                                            selectedItem.waktu_ditemukan,
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>

                                            <div className="rounded-xl border border-dashed border-[#45475a] bg-[#1e1e2e]/70 px-4 py-3 text-xs text-[#a6adc8]">
                                                Merasa barang ini milik Anda?
                                                Siapkan NIM, deskripsi ciri
                                                khusus, dan foto bukti
                                                kepemilikan untuk mengajukan
                                                klaim.
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedItem(null)
                                            }
                                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                                        >
                                            Tutup
                                        </button>
                                        {selectedItem && (
                                            <Link
                                                href={route(
                                                    'klaim.create',
                                                    selectedItem.id_barang,
                                                )}
                                                className="rounded-lg bg-[#cba6f7] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#b4befe]"
                                            >
                                                Ajukan Klaim
                                            </Link>
                                        )}
                                    </div>
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </Dialog>
            </Transition>
        </div>
    );
}
