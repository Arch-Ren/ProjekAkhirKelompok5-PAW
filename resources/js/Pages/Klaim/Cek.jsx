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
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(parsed);
}

function labelMetode(metode) {
    if (metode === 'qr_form' || metode === 'Scan QR') {
        return 'QR Form (Google Form)';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM (Kartu Tanda Mahasiswa)';
    }

    return metode || '-';
}

export default function Cek({
    kode = '',
    klaim = null,
    sudahDicari = false,
    statusKlaim = {},
}) {
    const [kodeInput, setKodeInput] = useState(kode ?? '');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [canceling, setCanceling] = useState(false);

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

    const badgeClass =
        statusBadgeMap[klaim?.status_klaim] ??
        'border-[#45475a] bg-[#313244] text-[#cdd6f4]';

    const isDiajukan = klaim?.status_klaim === statusKlaim.DIAJUKAN;
    const isDisetujui = klaim?.status_klaim === statusKlaim.DISETUJUI;
    const isDitolak = klaim?.status_klaim === statusKlaim.DITOLAK;
    const isDikembalikan = klaim?.status_klaim === statusKlaim.DIKEMBALIKAN;

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = kodeInput.trim().toUpperCase();
        router.get(
            route('klaim.cek'),
            trimmed ? { kode: trimmed } : {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const confirmCancel = () => {
        if (!klaim?.kode_klaim) {
            return;
        }

        setCanceling(true);
        router.patch(
            route('klaim.batal', klaim.kode_klaim),
            {},
            {
                onFinish: () => {
                    setCanceling(false);
                    setShowCancelModal(false);
                },
            },
        );
    };

    return (
        <MainLayout title="Cek Status Klaim">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href="/"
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
                        <span>Kembali ke Beranda</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                        Cek Status Klaim
                    </h1>
                    <p className="mt-1 text-sm text-[#a6adc8]">
                        Masukkan kode klaim yang Anda terima saat pengajuan
                        untuk melihat perkembangan verifikasi petugas.
                    </p>
                </div>

                {/* Form Pencarian Kode Klaim */}
                <section className="rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row sm:items-center"
                    >
                        <input
                            type="text"
                            value={kodeInput}
                            onChange={(e) => setKodeInput(e.target.value)}
                            placeholder="Masukkan kode klaim (contoh: KLM-000001)"
                            className="w-full rounded-lg border border-[#45475a] bg-[#1e1e2e] px-4 py-2.5 font-mono text-sm uppercase text-[#cdd6f4] placeholder:font-sans placeholder:normal-case placeholder:text-[#6c7086] transition focus:border-[#cba6f7] focus:outline-none focus:ring-2 focus:ring-[#cba6f7]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg bg-[#cba6f7] px-5 py-2.5 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe]"
                        >
                            Cek Status
                        </button>
                    </form>
                </section>

                {/* Hasil Tidak Ditemukan */}
                {sudahDicari && !klaim && (
                    <section className="rounded-2xl border border-[#313244] bg-[#181825] px-6 py-12 text-center shadow-xl shadow-[#11111b]/40">
                        <p className="text-base font-semibold text-[#cdd6f4]">
                            Kode klaim{' '}
                            <span className="font-mono text-[#f38ba8]">
                                {kode}
                            </span>{' '}
                            tidak ditemukan.
                        </p>
                        <p className="mt-1.5 text-xs text-[#a6adc8]">
                            Pastikan penulisan kode klaim sudah benar (atau
                            klaim mungkin sebelumnya telah dibatalkan).
                        </p>
                    </section>
                )}

                {/* Hasil Ditemukan */}
                {klaim && (
                    <section className="space-y-5 rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#313244] pb-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Kode Klaim
                                </p>
                                <p className="mt-0.5 font-mono text-lg font-bold text-[#b4befe]">
                                    {klaim.kode_klaim}
                                </p>
                            </div>
                            <span
                                className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${badgeClass}`}
                            >
                                {klaim.status_klaim}
                            </span>
                        </div>

                        {/* Pesan Status Kontekstual */}
                        {isDiajukan && (
                            <div className="rounded-xl border border-[#f9e2af]/30 bg-[#f9e2af]/10 p-4 text-sm text-[#f9e2af]">
                                Pengajuan klaim Anda sedang menunggu verifikasi
                                oleh petugas keamanan. Hasil verifikasi akan
                                dikirim ke email mahasiswa Anda.
                            </div>
                        )}

                        {isDisetujui && (
                            <div className="rounded-xl border border-[#a6e3a1]/30 bg-[#a6e3a1]/10 p-4 text-sm text-[#a6e3a1]">
                                <p className="font-semibold">
                                    Klaim Anda Disetujui!
                                </p>
                                <p className="mt-1 text-xs text-[#cdd6f4]">
                                    Silakan datang ke{' '}
                                    <span className="font-semibold">
                                        Pos Keamanan Gedung F Lantai 1 FILKOM UB
                                    </span>{' '}
                                    dengan membawa KTM atau melakukan Scan QR
                                    untuk serah terima barang.
                                </p>
                            </div>
                        )}

                        {isDitolak && (
                            <div className="rounded-xl border border-[#f38ba8]/30 bg-[#f38ba8]/10 p-4 text-sm">
                                <p className="font-semibold text-[#f38ba8]">
                                    Klaim Ditolak
                                </p>
                                <p className="mt-1 whitespace-pre-line text-xs text-[#cdd6f4]">
                                    Alasan:{' '}
                                    {klaim.alasan_penolakan ||
                                        'Bukti atau ciri barang belum sesuai.'}
                                </p>
                            </div>
                        )}

                        {isDikembalikan && (
                            <div className="rounded-xl border border-[#cba6f7]/30 bg-[#cba6f7]/10 p-4 text-sm">
                                <p className="font-semibold text-[#cba6f7]">
                                    Barang Sudah Dikembalikan
                                </p>
                                {klaim.serah_terima && (
                                    <p className="mt-1 text-xs text-[#cdd6f4]">
                                        Diserahterimakan pada{' '}
                                        {formatWaktu(
                                            klaim.serah_terima
                                                .waktu_serah_terima,
                                        )}{' '}
                                        melalui{' '}
                                        {labelMetode(
                                            klaim.serah_terima.metode_validasi,
                                        )}
                                        .
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Detail Klaim & Barang (Hanya Data Publik) */}
                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Pengklaim
                                </dt>
                                <dd className="mt-1 font-medium text-[#cdd6f4]">
                                    {klaim.mahasiswa?.nama || '-'}
                                </dd>
                                <dd className="font-mono text-xs text-[#a6adc8]">
                                    {klaim.nim_pengklaim}
                                    {klaim.mahasiswa?.prodi
                                        ? ` • ${klaim.mahasiswa.prodi}`
                                        : ''}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Tanggal Pengajuan
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {formatTanggal(klaim.tanggal_klaim)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Barang Temuan
                                </dt>
                                <dd className="mt-1 font-medium text-[#cdd6f4]">
                                    {klaim.barang_temuan?.deskripsi_singkat ||
                                        '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {klaim.barang_temuan?.lokasi_ditemukan ||
                                        '-'}
                                </dd>
                            </div>

                            <div className="sm:col-span-2">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Deskripsi Ciri yang Diajukan
                                </dt>
                                <dd className="mt-1.5 whitespace-pre-line rounded-xl border border-[#313244] bg-[#1e1e2e]/70 p-3.5 text-sm text-[#cdd6f4]">
                                    {klaim.deskripsi_ciri || '-'}
                                </dd>
                            </div>
                        </dl>

                        {/* Aksi Batalkan Klaim (Hanya jika masih Diajukan) */}
                        {isDiajukan && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#313244] pt-4">
                                <p className="text-xs text-[#a6adc8]">
                                    Salah pilih barang? Klaim masih bisa
                                    dibatalkan selama belum diverifikasi.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setShowCancelModal(true)}
                                    className="rounded-lg border border-[#f38ba8]/50 bg-[#f38ba8]/15 px-4 py-2 text-xs font-semibold text-[#f38ba8] transition hover:border-[#f38ba8] hover:bg-[#f38ba8]/25"
                                >
                                    Batalkan Klaim
                                </button>
                            </div>
                        )}
                    </section>
                )}
            </div>

            {/* Modal Konfirmasi Pembatalan Klaim */}
            <Transition show={showCancelModal} as={Fragment}>
                <Dialog
                    as="div"
                    className="relative z-50"
                    onClose={() => !canceling && setShowCancelModal(false)}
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
                                        Batalkan Pengajuan Klaim?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#a6adc8]">
                                        Yakin ingin membatalkan klaim{' '}
                                        <span className="font-mono font-semibold text-[#cdd6f4]">
                                            {klaim?.kode_klaim}
                                        </span>
                                        ? Data pengajuan dan bukti klaim akan
                                        dihapus.
                                    </p>

                                    <div className="mt-6 flex items-center justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowCancelModal(false)
                                            }
                                            disabled={canceling}
                                            className="rounded-lg border border-[#45475a] px-4 py-2 text-sm font-medium text-[#cdd6f4] transition hover:bg-[#313244] disabled:opacity-50"
                                        >
                                            Tidak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={confirmCancel}
                                            disabled={canceling}
                                            className="rounded-lg bg-[#f38ba8] px-4 py-2 text-sm font-semibold text-[#11111b] transition hover:bg-[#eba0ac] disabled:opacity-50"
                                        >
                                            {canceling
                                                ? 'Membatalkan...'
                                                : 'Ya, Batalkan'}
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
