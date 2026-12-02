import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { formatWaktu } from '@/utils/dateTime';

function formatPaginationLabel(label) {
    if (label.includes('Previous')) {
        return 'Sebelumnya';
    }

    if (label.includes('Next')) {
        return 'Berikutnya';
    }

    return label;
}

function isQrMethod(metode) {
    return metode === 'qr_form' || metode === 'Scan QR';
}

function labelMetode(metode) {
    if (isQrMethod(metode)) {
        return 'QR Form';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM';
    }

    return metode || '-';
}

export default function Index({
    serahTerima = {
        data: [],
        links: [],
        total: 0,
        from: 0,
        to: 0,
        current_page: 1,
        per_page: 15,
        last_page: 1,
    },
    filters = { q: '' },
}) {
    const [search, setSearch] = useState(filters?.q ?? '');

    const items = Array.isArray(serahTerima)
        ? serahTerima
        : (serahTerima?.data ?? []);
    const links = Array.isArray(serahTerima?.links) ? serahTerima.links : [];
    const total = serahTerima?.total ?? items.length;
    const currentPage = serahTerima?.current_page ?? 1;
    const perPage = serahTerima?.per_page ?? 15;
    const activeQuery = filters?.q ?? '';

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = search.trim();

        router.get(
            route('admin.serah-terima.index'),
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
            route('admin.serah-terima.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <MainLayout title="Riwayat Serah Terima">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Judul */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                            Riwayat Serah Terima
                        </h1>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                            Catat dan lihat bukti penyerahan barang temuan yang telah dikembalikan ke pemilik.
                        </p>
                    </div>

                    <p className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                        Total:{' '}
                        <span className="font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                            {total}
                        </span>{' '}
                        catatan
                    </p>
                </div>

                {/* Toolbar: Pencarian di kiri & tombol + Catat Serah Terima di kanan */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <form
                        onSubmit={handleSearch}
                        className="flex w-full items-center gap-2 sm:max-w-md"
                    >
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode klaim, barang, nama, atau NIM..."
                            className="w-full rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] dark:border-[#3f3f3f] dark:bg-[#2a2a2a] dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/50 dark:hover:bg-[#2a2a2a] dark:hover:text-[#ff9e64]"
                        >
                            Cari
                        </button>
                        {activeQuery && (
                            <button
                                type="button"
                                onClick={handleResetSearch}
                                className="shrink-0 rounded-lg border border-[#ccd0da] px-3 py-2 text-xs font-medium text-[#5c5f77] transition hover:bg-[#e6e9ef] hover:text-[#1e1e2e] dark:border-[#2a2a2a] dark:text-[#a3a3a3] dark:hover:bg-[#2a2a2a] dark:hover:text-[#f5f5f5]"
                            >
                                Reset
                            </button>
                        )}
                    </form>

                    <Link
                        href={route('admin.serah-terima.create')}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-[#eff1f5] sm:self-auto dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a] dark:focus:ring-[#ff9e64]/60 dark:focus:ring-offset-[#111111]"
                    >
                        <span
                            aria-hidden="true"
                            className="text-base leading-none"
                        >
                            +
                        </span>
                        <span>Catat Serah Terima</span>
                    </Link>
                </div>

                {/* Tabel Riwayat Serah Terima */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#ccd0da] bg-white shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] divide-y divide-[#ccd0da] text-left text-sm lg:min-w-0 dark:divide-[#2a2a2a]">
                            <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:bg-[#090909]/60 dark:text-[#a3a3a3]">
                                <tr>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        No
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Kode Klaim
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Barang
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Pengambil
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Metode
                                    </th>
                                    <th
                                        scope="col"
                                        className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5"
                                    >
                                        Waktu Serah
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
                                <tbody className="divide-y divide-[#e6e9ef] text-[#1e1e2e] dark:divide-[#2a2a2a]/80 dark:text-[#f5f5f5]">
                                    {items.map((item, index) => (
                                        <tr
                                            key={item.id_serah_terima}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#2a2a2a]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a3a3a3]">
                                                {(currentPage - 1) * perPage +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 font-mono text-xs font-semibold text-[#1e66f5] sm:px-4 sm:py-3.5 dark:text-[#ff9e64]">
                                                {item.kode_klaim || '-'}
                                            </td>
                                            <td
                                                className="max-w-xs px-3 py-3 text-[#1e1e2e] sm:px-4 sm:py-3.5 dark:text-[#f5f5f5]"
                                                title={
                                                    item.deskripsi_singkat || ''
                                                }
                                            >
                                                <p className="line-clamp-2">
                                                    {item.deskripsi_singkat ||
                                                        '-'}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <p className="font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {item.nama_pengambil || '-'}
                                                </p>
                                                <p className="font-mono text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    {item.nim_pengambil || '-'}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                                        isQrMethod(
                                                            item.metode_validasi,
                                                        )
                                                            ? 'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/15 dark:text-[#ff9e64]'
                                                            : 'border-violet-500/30 bg-violet-50 text-violet-700 dark:border-[#94e2d5]/30 dark:bg-[#94e2d5]/15 dark:text-[#94e2d5]'
                                                    }`}
                                                >
                                                    {labelMetode(
                                                        item.metode_validasi,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#5c5f77] sm:px-4 sm:py-3.5 dark:text-[#a3a3a3]">
                                                {formatWaktu(
                                                    item.waktu_serah_terima,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-right sm:px-4 sm:py-3.5">
                                                <Link
                                                    href={route(
                                                        'admin.serah-terima.show',
                                                        item.id_serah_terima,
                                                    )}
                                                    className="inline-flex items-center rounded-md border border-[#ccd0da] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#2563eb] transition hover:border-[#2563eb]/40 hover:bg-[#eff6ff] dark:border-[#3f3f3f] dark:bg-[#2a2a2a]/60 dark:text-[#ff9e64] dark:hover:border-[#ff9e64]/50 dark:hover:bg-[#2a2a2a]"
                                                >
                                                    Lihat Bukti
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            )}
                        </table>
                    </div>

                    {/* Empty State */}
                    {items.length === 0 && (
                        <div className="border-t border-[#e6e9ef] px-6 py-14 text-center text-sm text-[#5c5f77] dark:border-[#2a2a2a]/80 dark:text-[#a3a3a3]">
                            <p className="font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {activeQuery
                                    ? `Tidak ada catatan serah terima yang cocok dengan "${activeQuery}".`
                                    : 'Belum ada catatan serah terima.'}
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                {activeQuery
                                    ? 'Coba kata kunci lain atau reset pencarian.'
                                    : 'Klik tombol "+ Catat Serah Terima" saat pemilik mengambil barang yang klaimnya disetujui.'}
                            </p>
                            {activeQuery && (
                                <button
                                    type="button"
                                    onClick={handleResetSearch}
                                    className="mt-4 rounded-lg border border-[#ccd0da] px-3.5 py-1.5 text-xs font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                                >
                                    Tampilkan Semua
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser tabel di layar kecil */}
                    {items.length > 0 && (
                        <div className="border-t border-[#e6e9ef] px-4 py-2 text-center text-[11px] text-[#8c8fa1] lg:hidden dark:border-[#2a2a2a]/60 dark:text-[#737373]">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {serahTerima?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#ccd0da] bg-[#f8fafc] px-4 py-3 sm:flex-row dark:border-[#2a2a2a] dark:bg-[#090909]/40">
                            <p className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {serahTerima.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {serahTerima.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {total}
                                </span>{' '}
                                catatan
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
                                                className="cursor-not-allowed rounded-lg border border-[#e6e9ef] px-3 py-1.5 text-xs text-[#9ca0b0] dark:border-[#2a2a2a] dark:text-[#737373]"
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
                                                    ? 'border-[#1e66f5] bg-[#1e66f5] text-white dark:border-[#ff9e64] dark:bg-[#ff9e64] dark:text-[#090909]'
                                                    : 'border-[#ccd0da] bg-white text-[#1e1e2e] hover:border-[#bcc0cc] hover:bg-[#e6e9ef] dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:hover:border-[#3f3f3f] dark:hover:bg-[#2a2a2a]'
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
        </MainLayout>
    );
}
