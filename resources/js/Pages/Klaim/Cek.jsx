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
            'border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]',
        [statusKlaim.DISETUJUI]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]',
        [statusKlaim.DITOLAK]:
            'border-rose-500/30 bg-rose-500/10 text-[#e11d48] dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]',
        [statusKlaim.DIKEMBALIKAN]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#89b4fa]',
    };

    const badgeClass =
        statusBadgeMap[klaim?.status_klaim] ??
        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]';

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
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#45475a] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/60 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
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

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                        Cek Status Klaim
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                        Masukkan kode klaim yang Anda terima saat pengajuan
                        untuk melihat perkembangan verifikasi petugas.
                    </p>
                </div>

                {/* Form Pencarian Kode Klaim */}
                <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row sm:items-center"
                    >
                        <input
                            type="text"
                            value={kodeInput}
                            onChange={(e) => setKodeInput(e.target.value)}
                            placeholder="Masukkan kode klaim (contoh: KLM-000001)"
                            className="w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-4 py-2.5 font-mono text-sm uppercase text-[#1e1e2e] transition placeholder:font-sans placeholder:normal-case placeholder:text-[#8c8fa1] focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#45475a] dark:bg-[#1e1e2e] dark:text-[#cdd6f4] dark:placeholder:text-[#6c7086] dark:focus:border-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg bg-[#1e66f5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                        >
                            Cek Status
                        </button>
                    </form>
                </section>

                {/* Hasil Tidak Ditemukan */}
                {sudahDicari && !klaim && (
                    <section className="rounded-2xl border border-[#ccd0da] bg-white px-6 py-12 text-center shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <p className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                            Kode klaim{' '}
                            <span className="font-mono text-[#e11d48] dark:text-[#f38ba8]">
                                {kode}
                            </span>{' '}
                            tidak ditemukan.
                        </p>
                        <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            Pastikan penulisan kode klaim sudah benar (atau
                            klaim mungkin sebelumnya telah dibatalkan).
                        </p>
                    </section>
                )}

                {/* Hasil Ditemukan */}
                {klaim && (
                    <section className="space-y-5 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e9ef] pb-4 dark:border-[#313244]">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Kode Klaim
                                </p>
                                <p className="mt-0.5 font-mono text-lg font-bold text-[#1e66f5] dark:text-[#89b4fa]">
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
                            <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                                Pengajuan klaim Anda sedang menunggu verifikasi
                                oleh petugas keamanan. Hasil verifikasi akan
                                dikirim ke email mahasiswa Anda.
                            </div>
                        )}

                        {isDisetujui && (
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/10 dark:text-[#a6e3a1]">
                                <p className="font-semibold">
                                    Klaim Anda Disetujui!
                                </p>
                                <p className="mt-1 text-xs text-[#1e1e2e] dark:text-[#cdd6f4]">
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
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/10">
                                <p className="font-semibold text-[#e11d48] dark:text-[#f38ba8]">
                                    Klaim Ditolak
                                </p>
                                <p className="mt-1 whitespace-pre-line text-xs text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Alasan:{' '}
                                    {klaim.alasan_penolakan ||
                                        'Bukti atau ciri barang belum sesuai.'}
                                </p>
                            </div>
                        )}

                        {isDikembalikan && (
                            <div className="rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] p-4 text-sm dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10">
                                <p className="font-semibold text-[#1d4ed8] dark:text-[#89b4fa]">
                                    Barang Sudah Dikembalikan
                                </p>
                                {klaim.serah_terima && (
                                    <p className="mt-1 text-xs text-[#1e1e2e] dark:text-[#cdd6f4]">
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
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Pengklaim
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {klaim.mahasiswa?.nama || '-'}
                                </dd>
                                <dd className="font-mono text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    {klaim.nim_pengklaim}
                                    {klaim.mahasiswa?.prodi
                                        ? ` • ${klaim.mahasiswa.prodi}`
                                        : ''}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Tanggal Pengajuan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {formatTanggal(klaim.tanggal_klaim)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Barang Temuan
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {klaim.barang_temuan?.deskripsi_singkat ||
                                        '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    {klaim.barang_temuan?.lokasi_ditemukan ||
                                        '-'}
                                </dd>
                            </div>

                            <div className="sm:col-span-2">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                    Deskripsi Ciri yang Diajukan
                                </dt>
                                <dd className="mt-1.5 whitespace-pre-line rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-3.5 text-sm text-[#1e1e2e] dark:border-[#313244] dark:bg-[#1e1e2e]/70 dark:text-[#cdd6f4]">
                                    {klaim.deskripsi_ciri || '-'}
                                </dd>
                            </div>
                        </dl>

                        {/* Aksi Batalkan Klaim (Hanya jika masih Diajukan) */}
                        {isDiajukan && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e9ef] pt-4 dark:border-[#313244]">
                                <p className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Salah pilih barang? Klaim masih bisa
                                    dibatalkan selama belum diverifikasi.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setShowCancelModal(true)}
                                    className="rounded-lg border border-rose-500/40 bg-rose-50 px-4 py-2 text-xs font-semibold text-[#e11d48] transition hover:border-[#e11d48] hover:bg-rose-100 dark:border-[#f38ba8]/50 dark:bg-[#f38ba8]/15 dark:text-[#f38ba8] dark:hover:border-[#f38ba8] dark:hover:bg-[#f38ba8]/25"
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
                                        Batalkan Pengajuan Klaim?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                        Yakin ingin membatalkan klaim{' '}
                                        <span className="font-mono font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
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
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                        >
                                            Tidak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={confirmCancel}
                                            disabled={canceling}
                                            className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#11111b] dark:hover:bg-[#eba0ac]"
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
