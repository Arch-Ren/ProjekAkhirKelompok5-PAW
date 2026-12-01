import { Link, router } from '@inertiajs/react';
import {
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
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
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}

function resolveFotoUrl(path) {
    if (!path) {
        return null;
    }

    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }

    return `/storage/${path}`;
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
    klaim = { data: [], links: [], total: 0, from: 0, to: 0, last_page: 1 },
    filters = { status: null },
    statusKlaim = {},
}) {
    const items = Array.isArray(klaim) ? klaim : (klaim?.data ?? []);
    const links = Array.isArray(klaim?.links) ? klaim.links : [];
    const total = klaim?.total ?? items.length;
    const activeStatus = filters?.status ?? null;
    const statusList = Object.values(statusKlaim);

    const statusBadgeMap = {
        [statusKlaim.DIAJUKAN]:
            'border-[#f9e2af]/30 bg-[#f9e2af]/10 text-[#f9e2af]',
        [statusKlaim.DISETUJUI]:
            'border-[#a6e3a1]/30 bg-[#a6e3a1]/10 text-[#a6e3a1]',
        [statusKlaim.DITOLAK]:
            'border-[#f38ba8]/30 bg-[#f38ba8]/10 text-[#f38ba8]',
        [statusKlaim.DIKEMBALIKAN]:
            'border-[#cba6f7]/30 bg-[#cba6f7]/10 text-[#cba6f7]',
    };

    const handleFilterStatus = (status) => {
        router.get('/admin/klaim', status ? { status } : {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <MainLayout title="Daftar Klaim">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Judul */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                            Daftar Klaim
                        </h1>
                        <p className="mt-1 text-sm text-[#a6adc8]">
                            Data pengajuan klaim barang temuan yang tercatat di database.
                        </p>
                    </div>

                    <p className="text-xs text-[#a6adc8]">
                        Total:{' '}
                        <span className="font-semibold text-[#cdd6f4]">
                            {total}
                        </span>{' '}
                        klaim
                    </p>
                </div>

                {/* Toolbar: Filter Status di kiri (dropdown di < lg, pill di >= lg) & tombol + Baru sejajar menempel di kanan */}
                <div className="flex items-center justify-between gap-3">
                    {/* Dropdown Filter Status untuk mobile, sm, dan md (< lg) */}
                    <div className="relative lg:hidden">
                        <Listbox
                            value={activeStatus ?? ''}
                            onChange={(value) =>
                                handleFilterStatus(value || null)
                            }
                        >
                            <ListboxButton className="inline-flex min-w-[160px] items-center justify-between gap-2 rounded-lg border border-[#313244] bg-[#181825] px-3.5 py-2 text-xs font-medium text-[#cdd6f4] transition hover:border-[#45475a] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/50 sm:min-w-[190px] sm:text-sm">
                                <span className="truncate">
                                    <span className="text-[#a6adc8]">
                                        Status:{' '}
                                    </span>
                                    <span className="font-semibold text-[#cba6f7]">
                                        {activeStatus ?? 'Semua'}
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
                                className="absolute left-0 top-full z-20 mt-2 w-48 origin-top-left rounded-xl border border-[#313244] bg-[#181825] p-1.5 shadow-xl shadow-[#11111b]/60 transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                            >
                                <ListboxOption
                                    value=""
                                    className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                >
                                    <span>Semua</span>
                                    {activeStatus === null && (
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

                                {statusList.map((status) => (
                                    <ListboxOption
                                        key={status}
                                        value={status}
                                        className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#cdd6f4] transition data-[focus]:bg-[#313244] data-[selected]:bg-[#313244]/70 data-[selected]:text-[#cba6f7] sm:text-sm"
                                    >
                                        <span>{status}</span>
                                        {activeStatus === status && (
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
                                ))}
                            </ListboxOptions>
                        </Listbox>
                    </div>

                    {/* Pill Filter Status untuk layar besar (>= lg) */}
                    <div className="hidden flex-wrap items-center gap-2 lg:flex">
                        <button
                            type="button"
                            onClick={() => handleFilterStatus(null)}
                            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                                activeStatus === null
                                    ? 'border-[#cba6f7]/50 bg-[#313244] text-[#cba6f7]'
                                    : 'border-[#313244] bg-[#181825] text-[#a6adc8] hover:border-[#45475a] hover:text-[#cdd6f4]'
                            }`}
                        >
                            Semua
                        </button>

                        {statusList.map((status) => {
                            const isActive = activeStatus === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => handleFilterStatus(status)}
                                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                                        isActive
                                            ? 'border-[#cba6f7]/50 bg-[#313244] text-[#cba6f7]'
                                            : 'border-[#313244] bg-[#181825] text-[#a6adc8] hover:border-[#45475a] hover:text-[#cdd6f4]'
                                    }`}
                                >
                                    {status}
                                </button>
                            );
                        })}
                    </div>

                    {/* Tautan cepat ke halaman cek klaim publik */}
                    <Link
                        href={route('klaim.cek')}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#45475a] bg-[#313244] px-3.5 py-2 text-xs font-medium text-[#cdd6f4] shadow-sm transition hover:border-[#cba6f7]/60 hover:text-[#cba6f7] sm:px-4 sm:text-sm"
                    >
                        <span>Cek Kode Klaim</span>
                    </Link>
                </div>

                {/* Tabel Data Klaim */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-[#313244] bg-[#181825] shadow-xl shadow-[#11111b]/40">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1040px] divide-y divide-[#313244] text-left text-xs xl:min-w-0 2xl:text-sm">
                            <thead className="bg-[#11111b]/60 text-[11px] font-semibold uppercase tracking-wide text-[#a6adc8] 2xl:text-xs 2xl:tracking-wider">
                                <tr>
                                    <th scope="col" className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Kode Klaim
                                    </th>
                                    <th scope="col" className="px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Barang Temuan
                                    </th>
                                    <th scope="col" className="px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        NIM Pengklaim
                                    </th>
                                    <th scope="col" className="px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Nama Pengklaim
                                    </th>
                                    <th scope="col" className="px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Deskripsi Ciri
                                    </th>
                                    <th scope="col" className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Foto Bukti
                                    </th>
                                    <th scope="col" className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Tanggal Klaim
                                    </th>
                                    <th scope="col" className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Status
                                    </th>
                                    <th scope="col" className="px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                        Alasan Penolakan
                                    </th>
                                    <th scope="col" className="whitespace-nowrap px-2.5 py-3 text-center 2xl:px-3.5 2xl:py-3.5">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            {items.length > 0 && (
                                <tbody className="divide-y divide-[#313244]/80 text-[#cdd6f4]">
                                    {items.map((item) => {
                                        const fotoUrl = resolveFotoUrl(item.foto_bukti);
                                        const badgeClass =
                                            statusBadgeMap[item.status_klaim] ??
                                            'border-[#45475a] bg-[#313244] text-[#cdd6f4]';

                                        return (
                                            <tr
                                                key={item.id_klaim}
                                                className="transition hover:bg-[#313244]/35"
                                            >
                                                <td className="whitespace-nowrap px-2.5 py-3 font-mono text-xs font-semibold 2xl:px-3.5 2xl:py-3.5">
                                                    <Link
                                                        href={route(
                                                            'admin.klaim.show',
                                                            item.id_klaim,
                                                        )}
                                                        className="text-[#b4befe] transition hover:text-[#cba6f7] hover:underline"
                                                    >
                                                        {item.kode_klaim || '-'}
                                                    </Link>
                                                </td>
                                                <td
                                                    className="max-w-[160px] px-2.5 py-3 text-[#a6adc8] 2xl:max-w-[210px] 2xl:px-3.5 2xl:py-3.5"
                                                    title={item.barang_temuan?.deskripsi_singkat || ''}
                                                >
                                                    <p className="line-clamp-2">
                                                        {item.barang_temuan?.deskripsi_singkat ?? '-'}
                                                    </p>
                                                </td>
                                                <td className="whitespace-nowrap px-2.5 py-3 font-mono text-[11px] text-[#cdd6f4] 2xl:px-3.5 2xl:py-3.5 2xl:text-xs">
                                                    {item.nim_pengklaim || '-'}
                                                </td>
                                                <td className="max-w-[125px] px-2.5 py-3 text-[#a6adc8] 2xl:max-w-[160px] 2xl:px-3.5 2xl:py-3.5">
                                                    <p className="line-clamp-2">
                                                        {item.mahasiswa?.nama ?? '-'}
                                                    </p>
                                                </td>
                                                <td
                                                    className="max-w-[190px] px-2.5 py-3 text-[#cdd6f4] 2xl:max-w-[260px] 2xl:px-3.5 2xl:py-3.5"
                                                    title={item.deskripsi_ciri || ''}
                                                >
                                                    <p className="line-clamp-2">
                                                        {item.deskripsi_ciri || '-'}
                                                    </p>
                                                </td>
                                                <td className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                                    {fotoUrl ? (
                                                        <a
                                                            href={fotoUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2 py-1 text-[11px] font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244] 2xl:px-2.5 2xl:text-xs"
                                                        >
                                                            Lihat Foto
                                                        </a>
                                                    ) : (
                                                        <span className="text-[#a6adc8]">-</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-2.5 py-3 text-[11px] text-[#a6adc8] 2xl:px-3.5 2xl:py-3.5 2xl:text-xs">
                                                    {formatTanggal(item.tanggal_klaim)}
                                                </td>
                                                <td className="whitespace-nowrap px-2.5 py-3 2xl:px-3.5 2xl:py-3.5">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium 2xl:px-2.5 2xl:text-xs ${badgeClass}`}
                                                    >
                                                        {item.status_klaim || '-'}
                                                    </span>
                                                </td>
                                                <td
                                                    className="max-w-[155px] px-2.5 py-3 text-[11px] text-[#a6adc8] 2xl:max-w-[210px] 2xl:px-3.5 2xl:py-3.5 2xl:text-xs"
                                                    title={item.alasan_penolakan || ''}
                                                >
                                                    <p className="line-clamp-2">
                                                        {item.alasan_penolakan || '-'}
                                                    </p>
                                                </td>
                                                <td className="whitespace-nowrap px-2.5 py-3 text-center 2xl:px-3.5 2xl:py-3.5">
                                                    <div className="inline-flex items-center justify-center gap-1 2xl:gap-1.5">
                                                        <Link
                                                            href={route(
                                                                'admin.klaim.show',
                                                                item.id_klaim,
                                                            )}
                                                            className="inline-flex items-center rounded-md border border-[#45475a] bg-[#313244]/60 px-2 py-1 text-[11px] font-medium text-[#89b4fa] transition hover:border-[#89b4fa]/50 hover:bg-[#313244] 2xl:px-2.5 2xl:text-xs"
                                                        >
                                                            Detail
                                                        </Link>
                                                        {item.status_klaim ===
                                                            statusKlaim.DISETUJUI &&
                                                        !item.serah_terima ? (
                                                            <Link
                                                                href={route(
                                                                    'admin.serah-terima.create',
                                                                    {
                                                                        klaim: item.id_klaim,
                                                                    },
                                                                )}
                                                                className="inline-flex items-center rounded-md border border-[#a6e3a1]/40 bg-[#a6e3a1]/15 px-2 py-1 text-[11px] font-medium text-[#a6e3a1] transition hover:border-[#a6e3a1]/70 hover:bg-[#a6e3a1]/25 2xl:px-2.5 2xl:text-xs"
                                                            >
                                                                Serah Terima
                                                            </Link>
                                                        ) : item.serah_terima ? (
                                                            <Link
                                                                href={route(
                                                                    'admin.serah-terima.show',
                                                                    item.serah_terima
                                                                        .id_serah_terima,
                                                                )}
                                                                className="inline-flex items-center rounded-md border border-[#cba6f7]/40 bg-[#cba6f7]/15 px-2 py-1 text-[11px] font-medium text-[#cba6f7] transition hover:border-[#cba6f7]/70 hover:bg-[#cba6f7]/25 2xl:px-2.5 2xl:text-xs"
                                                            >
                                                                Lihat Bukti
                                                            </Link>
                                                        ) : null}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            )}
                        </table>
                    </div>

                    {/* Empty State: selalu terpusat di layar (tidak tergeser keluar area scroll) */}
                    {items.length === 0 && (
                        <div className="border-t border-[#313244]/80 px-6 py-14 text-center text-sm text-[#a6adc8]">
                            <p className="font-medium text-[#cdd6f4]">
                                {activeStatus
                                    ? `Belum ada data klaim dengan status "${activeStatus}".`
                                    : 'Belum ada data klaim di database.'}
                            </p>
                            <p className="mt-1 text-xs text-[#a6adc8]">
                                {activeStatus
                                    ? 'Coba ganti filter status untuk melihat data lainnya.'
                                    : 'Data klaim yang masuk akan ditampilkan di tabel ini.'}
                            </p>
                            {activeStatus && (
                                <button
                                    type="button"
                                    onClick={() => handleFilterStatus(null)}
                                    className="mt-4 rounded-lg border border-[#45475a] px-3.5 py-1.5 text-xs font-medium text-[#cdd6f4] transition hover:bg-[#313244]"
                                >
                                    Tampilkan Semua
                                </button>
                            )}
                        </div>
                    )}

                    {/* Petunjuk geser tabel di layar di bawah xl saat ada data */}
                    {items.length > 0 && (
                        <div className="border-t border-[#313244]/60 px-4 py-2 text-center text-[11px] text-[#6c7086] xl:hidden">
                            Geser tabel ke samping untuk melihat seluruh kolom.
                        </div>
                    )}

                    {/* Footer Paginasi */}
                    {klaim?.last_page > 1 && links.length > 0 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#313244] bg-[#11111b]/40 px-4 py-3 sm:flex-row">
                            <p className="text-xs text-[#a6adc8]">
                                Menampilkan{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {klaim.from ?? 0}
                                </span>{' '}
                                sampai{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {klaim.to ?? 0}
                                </span>{' '}
                                dari{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {total}
                                </span>{' '}
                                data
                            </p>

                            <nav className="flex flex-wrap items-center gap-1" aria-label="Paginasi">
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
            </div>
        </MainLayout>
    );
}
