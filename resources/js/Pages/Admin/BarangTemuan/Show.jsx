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

function formatWaktu(value) {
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

function resolveFotoUrl(barang) {
    if (barang?.foto_url) {
        return barang.foto_url;
    }

    const path = barang?.foto_barang;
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

function FotoPreview({ barang }) {
    const [failed, setFailed] = useState(false);
    const url = resolveFotoUrl(barang);

    if (!url || failed) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#45475a] bg-[#1e1e2e]/70 px-4 py-10 text-center">
                <svg
                    className="h-9 w-9 text-[#6c7086]"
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
                {barang?.foto_barang && (
                    <p className="mt-1 break-all font-mono text-[11px] text-[#6c7086]">
                        {barang.foto_barang}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="overflow-hidden rounded-xl border border-[#313244] bg-[#11111b]">
                <img
                    src={url}
                    alt={barang?.deskripsi_singkat || 'Foto barang temuan'}
                    onError={() => setFailed(true)}
                    className="max-h-80 w-full object-contain"
                />
            </div>
            <div className="flex justify-end">
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#89b4fa] transition hover:text-[#b4befe]"
                >
                    <span>Buka ukuran penuh</span>
                    <span aria-hidden="true">↗</span>
                </a>
            </div>
        </div>
    );
}

export default function Show({
    barang,
    statusBarangList = [],
    statusKlaim = {},
}) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const penemu = barang?.penemu ?? null;
    const klaimList = Array.isArray(barang?.klaim) ? barang.klaim : [];

    const statusBarangBadgeMap = {
        [statusBarangList[0]]:
            'border-[#a6e3a1]/30 bg-[#a6e3a1]/10 text-[#a6e3a1]',
        [statusBarangList[1]]:
            'border-[#cba6f7]/30 bg-[#cba6f7]/10 text-[#cba6f7]',
        [statusBarangList[2]]:
            'border-[#f9e2af]/30 bg-[#f9e2af]/10 text-[#f9e2af]',
    };

    const statusKlaimBadgeMap = {
        [statusKlaim.DIAJUKAN]:
            'border-[#f9e2af]/30 bg-[#f9e2af]/10 text-[#f9e2af]',
        [statusKlaim.DISETUJUI]:
            'border-[#a6e3a1]/30 bg-[#a6e3a1]/10 text-[#a6e3a1]',
        [statusKlaim.DITOLAK]:
            'border-[#f38ba8]/30 bg-[#f38ba8]/10 text-[#f38ba8]',
        [statusKlaim.DIKEMBALIKAN]:
            'border-[#cba6f7]/30 bg-[#cba6f7]/10 text-[#cba6f7]',
    };

    const badgeBarangClass =
        statusBarangBadgeMap[barang?.status_barang] ??
        'border-[#45475a] bg-[#313244] text-[#cdd6f4]';

    const isTersimpan =
        Boolean(statusBarangList[0]) &&
        barang?.status_barang === statusBarangList[0];

    const handleDelete = () => {
        setDeleting(true);
        router.delete(route('admin.barang-temuan.destroy', barang.id_barang), {
            onFinish: () => {
                setDeleting(false);
                setShowDeleteModal(false);
            },
        });
    };

    return (
        <MainLayout title={`Detail Barang Temuan #${barang?.id_barang ?? ''}`}>
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Navigasi & Tombol Aksi */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <Link
                            href={route('admin.barang-temuan.index')}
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
                            <span>Kembali ke Daftar Barang Temuan</span>
                        </Link>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                                Detail Barang Temuan
                            </h1>
                            <span
                                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeBarangClass}`}
                            >
                                {barang?.status_barang || '-'}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#a6adc8]">
                            ID Barang{' '}
                            <span className="font-mono font-semibold text-[#b4befe]">
                                #{barang?.id_barang}
                            </span>{' '}
                            • Ditemukan pada{' '}
                            {formatWaktu(barang?.waktu_ditemukan)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isTersimpan && (
                            <Link
                                href={route('klaim.create', barang.id_barang)}
                                className="inline-flex items-center rounded-lg border border-[#cba6f7]/50 bg-[#cba6f7]/15 px-4 py-2 text-sm font-semibold text-[#cba6f7] transition hover:border-[#cba6f7] hover:bg-[#cba6f7]/25"
                            >
                                Form Klaim Publik
                            </Link>
                        )}
                        <Link
                            href={route(
                                'admin.barang-temuan.edit',
                                barang.id_barang,
                            )}
                            className="inline-flex items-center rounded-lg bg-[#f9e2af] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#fab387]"
                        >
                            Edit Barang
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className="inline-flex items-center rounded-lg border border-[#f38ba8]/50 bg-[#f38ba8]/15 px-4 py-2 text-sm font-semibold text-[#f38ba8] transition hover:border-[#f38ba8] hover:bg-[#f38ba8]/25"
                        >
                            Hapus
                        </button>
                    </div>
                </div>

                {/* Konten Utama 2 Kolom */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    {/* Kolom Kiri: Foto & Detail Barang */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6 lg:col-span-3">
                        <div className="flex items-center justify-between border-b border-[#313244] pb-4">
                            <div>
                                <h2 className="text-base font-semibold text-[#cdd6f4]">
                                    Informasi Barang
                                </h2>
                                <p className="mt-0.5 text-xs text-[#a6adc8]">
                                    Data publik beserta ciri khusus privat untuk
                                    verifikasi klaim.
                                </p>
                            </div>
                            <span className="rounded-full border border-[#cba6f7]/30 bg-[#cba6f7]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#cba6f7]">
                                Tampilan Admin
                            </span>
                        </div>

                        <FotoPreview barang={barang} />

                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Deskripsi Singkat (Publik)
                                </dt>
                                <dd className="mt-1 font-medium text-[#cdd6f4]">
                                    {barang?.deskripsi_singkat || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {barang?.lokasi_ditemukan || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Waktu Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {formatWaktu(barang?.waktu_ditemukan)}
                                </dd>
                            </div>
                        </dl>

                        {/* Ciri Khusus Privat */}
                        <div className="rounded-xl border border-[#cba6f7]/30 bg-[#cba6f7]/10 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#cba6f7]">
                                    Ciri Khusus Barang (Privat Admin)
                                </h3>
                                <span className="text-[11px] text-[#a6adc8]">
                                    Disembunyikan dari katalog publik
                                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#cdd6f4]">
                                {barang?.ciri_khusus ||
                                    'Belum ada catatan ciri khusus.'}
                            </p>
                        </div>

                        {/* Tindak Lanjut (jika ada) */}
                        {(barang?.tindak_lanjut ||
                            barang?.tanggal_tindak_lanjut) && (
                            <div className="rounded-xl border border-[#f9e2af]/30 bg-[#f9e2af]/10 p-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#f9e2af]">
                                    Catatan Tindak Lanjut
                                </h3>
                                <p className="mt-1.5 text-sm text-[#cdd6f4]">
                                    {barang.tindak_lanjut || '-'}
                                </p>
                                {barang.tanggal_tindak_lanjut && (
                                    <p className="mt-1 text-xs text-[#a6adc8]">
                                        Tanggal tindak lanjut:{' '}
                                        {formatTanggal(
                                            barang.tanggal_tindak_lanjut,
                                        )}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Kolom Kanan: Data Penemu + Riwayat Klaim */}
                    <div className="flex flex-col gap-6 lg:col-span-2">
                        {/* Kartu Penemu */}
                        <section className="rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                            <div className="border-b border-[#313244] pb-3">
                                <h2 className="text-base font-semibold text-[#cdd6f4]">
                                    Data Penemu (Privat)
                                </h2>
                                <p className="mt-0.5 text-xs text-[#a6adc8]">
                                    Bukti penyerahan barang temuan ke Pos
                                    Keamanan Gedung F Lantai 1.
                                </p>
                            </div>

                            <dl className="mt-4 space-y-3 text-sm">
                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                        Nama Penemu
                                    </dt>
                                    <dd className="mt-1 font-medium text-[#cdd6f4]">
                                        {penemu?.nama_penemu || '-'}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                        Status Penemu
                                    </dt>
                                    <dd className="mt-1 text-[#cdd6f4]">
                                        {penemu?.status_penemu || '-'}
                                    </dd>
                                </div>

                                {penemu?.nim && (
                                    <div>
                                        <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                            NIM Penemu
                                        </dt>
                                        <dd className="mt-1 font-mono text-[#cdd6f4]">
                                            {penemu.nim}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </section>

                        {/* Kartu Daftar Klaim untuk Barang Ini */}
                        <section className="flex flex-1 flex-col rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                            <div className="flex items-center justify-between border-b border-[#313244] pb-3">
                                <div>
                                    <h2 className="text-base font-semibold text-[#cdd6f4]">
                                        Pengajuan Klaim Terkait
                                    </h2>
                                    <p className="mt-0.5 text-xs text-[#a6adc8]">
                                        Total {klaimList.length} klaim untuk
                                        barang ini.
                                    </p>
                                </div>
                                <Link
                                    href={route('admin.klaim.index')}
                                    className="text-xs font-medium text-[#cba6f7] transition hover:text-[#b4befe]"
                                >
                                    Semua Klaim →
                                </Link>
                            </div>

                            {klaimList.length === 0 ? (
                                <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                                    <p className="text-sm font-medium text-[#cdd6f4]">
                                        Belum ada pengajuan klaim
                                    </p>
                                    <p className="mt-1 text-xs text-[#a6adc8]">
                                        Klaim yang diajukan mahasiswa untuk
                                        barang ini akan muncul di sini.
                                    </p>
                                </div>
                            ) : (
                                <ul className="mt-4 space-y-3">
                                    {klaimList.map((klaim) => {
                                        const klaimBadge =
                                            statusKlaimBadgeMap[
                                                klaim.status_klaim
                                            ] ??
                                            'border-[#45475a] bg-[#313244] text-[#cdd6f4]';

                                        return (
                                            <li
                                                key={klaim.id_klaim}
                                                className="rounded-xl border border-[#313244] bg-[#1e1e2e]/70 p-3.5 transition hover:border-[#45475a]"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="font-mono text-xs font-semibold text-[#b4befe]">
                                                            {klaim.kode_klaim}
                                                        </p>
                                                        <p className="mt-0.5 text-sm font-medium text-[#cdd6f4]">
                                                            {klaim.mahasiswa
                                                                ?.nama ||
                                                                klaim.nim_pengklaim}
                                                        </p>
                                                        <p className="font-mono text-xs text-[#a6adc8]">
                                                            {
                                                                klaim.nim_pengklaim
                                                            }
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${klaimBadge}`}
                                                    >
                                                        {klaim.status_klaim}
                                                    </span>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between border-t border-[#313244]/80 pt-2.5 text-xs">
                                                    <span className="text-[#a6adc8]">
                                                        {formatTanggal(
                                                            klaim.tanggal_klaim,
                                                        )}
                                                    </span>
                                                    <Link
                                                        href={route(
                                                            'admin.klaim.show',
                                                            klaim.id_klaim,
                                                        )}
                                                        className="font-medium text-[#89b4fa] transition hover:text-[#b4befe]"
                                                    >
                                                        Periksa Klaim →
                                                    </Link>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            </div>

            {/* Modal Konfirmasi Hapus */}
            <Transition show={showDeleteModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => !deleting && setShowDeleteModal(false)}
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
                                        Data barang{' '}
                                        <span className="font-semibold text-[#cdd6f4]">
                                            {barang?.deskripsi_singkat}
                                        </span>{' '}
                                        akan dihapus permanen dari sistem.
                                    </p>

                                    {klaimList.length > 0 && (
                                        <div className="mt-3 rounded-xl border border-[#f9e2af]/30 bg-[#f9e2af]/10 p-3 text-xs text-[#f9e2af]">
                                            Barang ini sudah memiliki{' '}
                                            <span className="font-semibold">
                                                {klaimList.length} klaim
                                            </span>{' '}
                                            sehingga tidak bisa dihapus permanen.
                                            Ubah statusnya saja di halaman Edit.
                                        </div>
                                    )}

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowDeleteModal(false)
                                            }
                                            disabled={deleting}
                                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244] disabled:opacity-50"
                                        >
                                            Batal
                                        </button>

                                        {klaimList.length > 0 ? (
                                            <Link
                                                href={route(
                                                    'admin.barang-temuan.edit',
                                                    barang.id_barang,
                                                )}
                                                className="rounded-lg bg-[#f9e2af] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#fab387]"
                                            >
                                                Ubah Status di Edit
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleDelete}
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
