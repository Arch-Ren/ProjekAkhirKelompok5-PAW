import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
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
                        <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                            Riwayat Serah Terima
                        </h1>
                        <p className="mt-1 text-sm text-[#a6adc8]">
                            Catat dan lihat bukti penyerahan barang temuan yang telah dikembalikan ke pemilik.
                        </p>
                    </div>

                    <p className="text-xs text-[#a6adc8]">
                        Total:{' '}
                        <span className="font-semibold text-[#cdd6f4]">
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
                        href={route('admin.serah-terima.create')}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-lg bg-[#cba6f7] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/60 focus:ring-offset-2 focus:ring-offset-[#1e1e2e] sm:self-auto"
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
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#313244] bg-[#181825] shadow-xl shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] divide-y divide-[#313244] text-left text-sm lg:min-w-0">
                            <thead className="bg-[#11111b]/60 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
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
                                <tbody className="divide-y divide-[#313244]/80 text-[#cdd6f4]">
                                    {items.map((item, index) => (
                                        <tr
                                            key={item.id_serah_terima}
                                            className="transition hover:bg-[#313244]/35"
                                        >
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
                                                {(currentPage - 1) * perPage +
                                                    index +
                                                    1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 font-mono text-xs font-semibold text-[#cba6f7] sm:px-4 sm:py-3.5">
                                                {item.kode_klaim || '-'}
                                            </td>
                                            <td
                                                className="max-w-xs px-3 py-3 text-[#cdd6f4] sm:px-4 sm:py-3.5"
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
                                                <p className="font-medium text-[#cdd6f4]">
                                                    {item.nama_pengambil || '-'}
                                                </p>
                                                <p className="font-mono text-xs text-[#a6adc8]">
                                                    {item.nim_pengambil || '-'}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 sm:px-4 sm:py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                                        isQrMethod(
                                                            item.metode_validasi,
                                                        )
                                                            ? 'border-[#89b4fa]/30 bg-[#89b4fa]/15 text-[#89b4fa]'
                                                            : 'border-[#cba6f7]/30 bg-[#cba6f7]/15 text-[#cba6f7]'
                                                    }`}
                                                >
                                                    {labelMetode(
                                                        item.metode_validasi,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-xs text-[#a6adc8] sm:px-4 sm:py-3.5">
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
                                                    className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2.5 py-1 text-xs font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244]"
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
                        <div className="border-t border-[#313244]/80 px-6 py-14 text-center text-sm text-[#a6adc8]">
                            <p className="font-medium text-[#cdd6f4]">
                                {activeQuery
                                    ? `Tidak ada catatan serah terima yang cocok dengan "${activeQuery}".`
                                    : 'Belum ada catatan serah terima.'}
                            </p>
                            <p className="mt-1 text-xs text-[#a6adc8]">
                                {activeQuery
                                    ? 'Coba kata kunci lain atau reset pencarian.'
                                    : 'Klik tombol "+ Catat Serah Terima" saat pemilik mengambil barang yang klaimnya disetujui.'}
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

                    {/* Petunjuk geser tabel di layar kecil */}
                    {items.length > 0 && (
                        <div className="border-t border-[#313244]/60 px-4 py-2 text-center text-[11px] text-[#6c7086] lg:hidden">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {serahTerima?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#313244] bg-[#11111b]/40 px-4 py-3 sm:flex-row">
                            <p className="text-xs text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {serahTerima.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {serahTerima.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#cdd6f4]">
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
        </MainLayout>
    );
}
