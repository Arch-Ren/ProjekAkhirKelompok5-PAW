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
import {
    formatTanggal,
    formatWaktu as formatWaktuWib,
} from '@/utils/dateTime';

const formatWaktu = (value) => formatWaktuWib(value, { month: 'long' });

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
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/10 dark:text-[#ff9e64]',
    };

    const badgeClass =
        statusBadgeMap[klaim?.status_klaim] ??
        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#3f3f3f] dark:bg-[#2a2a2a] dark:text-[#f5f5f5]';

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
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#3f3f3f] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/60 dark:hover:bg-[#2a2a2a] dark:hover:text-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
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

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                        Cek Status Klaim
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                        Masukkan kode klaim yang Anda terima saat pengajuan
                        untuk melihat perkembangan verifikasi petugas.
                    </p>
                </div>

                {/* Form Pencarian Kode Klaim */}
                <section className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row sm:items-center"
                    >
                        <input
                            type="text"
                            value={kodeInput}
                            onChange={(e) => setKodeInput(e.target.value)}
                            placeholder="Masukkan kode klaim (contoh: KLM-000001)"
                            className="w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-4 py-2.5 font-mono text-sm uppercase text-[#1e1e2e] transition placeholder:font-sans placeholder:normal-case placeholder:text-[#8c8fa1] focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:border-[#3f3f3f] dark:bg-[#111111] dark:text-[#f5f5f5] dark:placeholder:text-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-lg bg-[#1e66f5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                        >
                            Cek Status
                        </button>
                    </form>
                </section>

                {/* Hasil Tidak Ditemukan */}
                {sudahDicari && !klaim && (
                    <section className="rounded-2xl border border-[#ccd0da] bg-white px-6 py-12 text-center shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                        <p className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                            Kode klaim{' '}
                            <span className="font-mono text-[#e11d48] dark:text-[#f38ba8]">
                                {kode}
                            </span>{' '}
                            tidak ditemukan.
                        </p>
                        <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                            Pastikan penulisan kode klaim sudah benar (atau
                            klaim mungkin sebelumnya telah dibatalkan).
                        </p>
                    </section>
                )}

                {/* Hasil Ditemukan */}
                {klaim && (
                    <section className="space-y-5 rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:shadow-[#090909]/40">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e9ef] pb-4 dark:border-[#2a2a2a]">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Kode Klaim
                                </p>
                                <p className="mt-0.5 font-mono text-lg font-bold text-[#1e66f5] dark:text-[#ff9e64]">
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
                                <p className="mt-1 text-xs text-[#1e1e2e] dark:text-[#f5f5f5]">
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
                                <p className="mt-1 whitespace-pre-line text-xs text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    Alasan:{' '}
                                    {klaim.alasan_penolakan ||
                                        'Bukti atau ciri barang belum sesuai.'}
                                </p>
                            </div>
                        )}

                        {isDikembalikan && (
                            <div className="rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] p-4 text-sm dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/10">
                                <p className="font-semibold text-[#1d4ed8] dark:text-[#ff9e64]">
                                    Barang Sudah Dikembalikan
                                </p>
                                {klaim.serah_terima && (
                                    <p className="mt-1 text-xs text-[#1e1e2e] dark:text-[#f5f5f5]">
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
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Pengklaim
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {klaim.mahasiswa?.nama || '-'}
                                </dd>
                                <dd className="font-mono text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    {klaim.nim_pengklaim}
                                    {klaim.mahasiswa?.prodi
                                        ? ` • ${klaim.mahasiswa.prodi}`
                                        : ''}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Tanggal Pengajuan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {formatTanggal(klaim.tanggal_klaim)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Barang Temuan
                                </dt>
                                <dd className="mt-1 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {klaim.barang_temuan?.deskripsi_singkat ||
                                        '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="mt-1 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                    {klaim.barang_temuan?.lokasi_ditemukan ||
                                        '-'}
                                </dd>
                            </div>

                            <div className="sm:col-span-2">
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Deskripsi Ciri yang Diajukan
                                </dt>
                                <dd className="mt-1.5 whitespace-pre-line rounded-xl border border-[#e6e9ef] bg-[#f8fafc] p-3.5 text-sm text-[#1e1e2e] dark:border-[#2a2a2a] dark:bg-[#111111]/70 dark:text-[#f5f5f5]">
                                    {klaim.deskripsi_ciri || '-'}
                                </dd>
                            </div>
                        </dl>

                        {/* Aksi Batalkan Klaim (Hanya jika masih Diajukan) */}
                        {isDiajukan && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e9ef] pt-4 dark:border-[#2a2a2a]">
                                <p className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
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
                        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm dark:bg-[#090909]/75" />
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
                                <DialogPanel className="w-full max-w-sm rounded-2xl border border-[#ccd0da] bg-white p-6 text-[#1e1e2e] shadow-2xl shadow-slate-900/20 dark:border-[#2a2a2a] dark:bg-[#1b1b1b] dark:text-[#f5f5f5] dark:shadow-[#090909]/70">
                                    <DialogTitle className="text-lg font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                        Batalkan Pengajuan Klaim?
                                    </DialogTitle>

                                    <p className="mt-2 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                                        Yakin ingin membatalkan klaim{' '}
                                        <span className="font-mono font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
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
                                            className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                                        >
                                            Tidak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={confirmCancel}
                                            disabled={canceling}
                                            className="rounded-lg bg-[#e11d48] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:opacity-50 dark:bg-[#f38ba8] dark:text-[#090909] dark:hover:bg-[#eba0ac]"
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
