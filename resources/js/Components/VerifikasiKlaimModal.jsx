import { Fragment, useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import { formatTanggal } from '@/utils/dateTime';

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

function inferKategoriBarang(deskripsi = '') {
    const text = deskripsi.toLowerCase();
    if (
        /(charger|laptop|mouse|hp|handphone|powerbank|earphone|headset|flashdisk|kabel|elektronik|tablet|kalkulator)/.test(
            text,
        )
    ) {
        return 'Elektronik';
    }
    if (/(dompet|ktm|kartu|atm|sim|ktp|card)/.test(text)) {
        return 'Dompet/Kartu';
    }
    if (/(buku|dokumen|berkas|map|kertas|ijazah|transkrip|catatan)/.test(text)) {
        return 'Dokumen';
    }
    if (/(kunci|gembok|remote)/.test(text)) {
        return 'Kunci';
    }
    if (
        /(jam|kacamata|gelang|kalung|cincin|topi|tumbler|payung|tas|jaket|helm)/.test(
            text,
        )
    ) {
        return 'Aksesoris';
    }
    return 'Lainnya';
}

function ImageBox({ src, alt, emptyLabel }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (!src || failed) {
        return (
            <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] px-3 text-center text-xs text-[#8c8fa1] dark:border-[#3f3f3f] dark:bg-black/30 dark:text-[#737373]">
                <svg
                    className="h-7 w-7"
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
                <span className="mt-1.5">{emptyLabel}</span>
            </div>
        );
    }

    return (
        <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="group block overflow-hidden rounded-xl border border-[#ccd0da] bg-[#f1f5f9] dark:border-[#2a2a2a] dark:bg-[#090909]"
            title="Klik untuk buka ukuran penuh"
        >
            <img
                src={src}
                alt={alt}
                onError={() => setFailed(true)}
                className="h-36 w-full object-cover transition duration-200 group-hover:scale-[1.02]"
            />
        </a>
    );
}

export default function VerifikasiKlaimModal({
    klaim,
    statusKlaim = {},
    onClose,
    onFeedback = null,
}) {
    const isOpen = Boolean(klaim);
    const [keputusan, setKeputusan] = useState('');
    const [alasanPenolakan, setAlasanPenolakan] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState('');

    const barang = klaim?.barang_temuan ?? null;
    const mahasiswa = klaim?.mahasiswa ?? null;
    const statusDiajukan = statusKlaim.DIAJUKAN ?? 'Diajukan';
    const statusDisetujui = statusKlaim.DISETUJUI ?? 'Disetujui';
    const statusDitolak = statusKlaim.DITOLAK ?? 'Ditolak';
    const statusDikembalikan = statusKlaim.DIKEMBALIKAN ?? 'Dikembalikan';

    const isDiajukan = klaim?.status_klaim === statusDiajukan;
    const isDikembalikan = klaim?.status_klaim === statusDikembalikan;
    const isDisetujui = klaim?.status_klaim === statusDisetujui;

    useEffect(() => {
        if (klaim) {
            setKeputusan('');
            setAlasanPenolakan(klaim.alasan_penolakan ?? '');
            setLocalError('');
            setSubmitting(false);
        }
    }, [klaim]);

    const fotoBarangUrl = resolveFotoUrl(
        barang?.foto_url || barang?.foto_barang,
    );
    const fotoBuktiUrl = resolveFotoUrl(klaim?.foto_bukti);
    const kategoriBarang = inferKategoriBarang(barang?.deskripsi_singkat);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!klaim || submitting) {
            return;
        }

        if (isDikembalikan) {
            const msg =
                '409 Conflict: Klaim berstatus Dikembalikan tidak dapat diubah lagi.';
            setLocalError(msg);
            onFeedback?.({ type: 'error', message: msg });
            return;
        }

        if (!isDiajukan) {
            const msg = `409 Conflict: Hanya klaim berstatus ${statusDiajukan} yang dapat diverifikasi.`;
            setLocalError(msg);
            onFeedback?.({ type: 'error', message: msg });
            return;
        }

        if (!keputusan) {
            setLocalError(
                '400 Bad Request: Pilih keputusan verifikasi (Setuju atau Tolak) terlebih dahulu.',
            );
            return;
        }

        if (keputusan === statusDitolak) {
            const trimmed = alasanPenolakan.trim();
            if (!trimmed) {
                setLocalError(
                    '400 Bad Request: Alasan penolakan wajib diisi jika memilih Tolak.',
                );
                return;
            }
            if (trimmed.length < 5) {
                setLocalError(
                    '400 Bad Request: Alasan penolakan minimal 5 karakter.',
                );
                return;
            }
        }

        setLocalError('');
        setSubmitting(true);

        if (keputusan === statusDisetujui) {
            router.patch(
                route('admin.klaim.setujui', klaim.id_klaim),
                { from_index: true },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        onClose();
                    },
                    onError: (errs) => {
                        const first = Object.values(errs)[0];
                        setLocalError(
                            first || 'Gagal menyetujui klaim. Coba lagi.',
                        );
                    },
                    onFinish: () => setSubmitting(false),
                },
            );
            return;
        }

        router.patch(
            route('admin.klaim.tolak', klaim.id_klaim),
            {
                alasan_penolakan: alasanPenolakan.trim(),
                from_index: true,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
                onError: (errs) => {
                    const first =
                        errs.alasan_penolakan || Object.values(errs)[0];
                    setLocalError(
                        first
                            ? `400 Bad Request: ${first}`
                            : 'Gagal menolak klaim. Periksa kembali isian.',
                    );
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog
                as="div"
                className="relative z-50"
                onClose={() => !submitting && onClose()}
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
                    <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-md dark:bg-black/65" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto p-3 sm:p-5">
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
                            <DialogPanel className="glass-modal w-full max-w-6xl overflow-hidden rounded-2xl border text-[#1e1e2e] dark:text-[#f5f5f5]">
                                {/* Header Modal */}
                                <div className="glass-thead flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/[0.08] px-5 py-4 dark:border-white/[0.08]">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <DialogTitle className="text-base font-bold text-[#1e1e2e] sm:text-lg dark:text-[#f5f5f5]">
                                                Detail &amp; Keputusan Verifikasi
                                                Klaim
                                            </DialogTitle>
                                            <span className="rounded-md border border-[#1e66f5]/30 bg-[#dbeafe] px-2 py-0.5 font-mono text-xs font-semibold text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/15 dark:text-[#ff9e64]">
                                                {klaim?.kode_klaim || '-'}
                                            </span>
                                            <span className="rounded-full border border-slate-400/30 bg-slate-500/10 px-2.5 py-0.5 text-xs font-medium text-[#4c4f69] dark:text-[#d4d4d4]">
                                                Status:{' '}
                                                {klaim?.status_klaim || '-'}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                            Bandingkan data barang temuan dengan
                                            bukti klaim mahasiswa sebelum
                                            menyimpan keputusan (LF-BR-02).
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {klaim?.id_klaim && (
                                            <Link
                                                href={route(
                                                    'admin.klaim.show',
                                                    klaim.id_klaim,
                                                )}
                                                className="rounded-lg border border-[#ccd0da] bg-white/70 px-3 py-1.5 text-xs font-medium text-[#1e66f5] transition hover:bg-[#eff6ff] dark:border-[#3f3f3f] dark:bg-[#2a2a2a]/60 dark:text-[#ff9e64] dark:hover:bg-[#2a2a2a]"
                                            >
                                                Halaman Penuh ↗
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={onClose}
                                            aria-label="Tutup modal"
                                            className="rounded-lg border border-[#ccd0da] p-1.5 text-[#5c5f77] transition hover:bg-[#e6e9ef] hover:text-[#1e1e2e] dark:border-[#3f3f3f] dark:text-[#a3a3a3] dark:hover:bg-[#2a2a2a] dark:hover:text-[#f5f5f5]"
                                        >
                                            <svg
                                                className="h-4 w-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={2}
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M6 18 18 6M6 6l12 12"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* 3 Sub-Panel SDD v1.0 */}
                                <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-3">
                                    {/* Sub-Panel Kiri: Data Barang Temuan */}
                                    <section className="glass-sub flex flex-col gap-3 rounded-xl border p-4">
                                        <div className="flex items-center justify-between border-b border-slate-900/[0.08] pb-2.5 dark:border-white/[0.08]">
                                            <h3 className="text-sm font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                1. Data Barang Temuan
                                            </h3>
                                            <span className="font-mono text-xs text-[#1e66f5] dark:text-[#ff9e64]">
                                                ID #{barang?.id_barang ?? '-'}
                                            </span>
                                        </div>

                                        <ImageBox
                                            src={fotoBarangUrl}
                                            alt={
                                                barang?.deskripsi_singkat ||
                                                'Foto barang temuan'
                                            }
                                            emptyLabel="Foto barang belum tersedia"
                                        />

                                        <dl className="space-y-2.5 text-xs">
                                            <div>
                                                <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Deskripsi Singkat
                                                </dt>
                                                <dd className="mt-0.5 text-sm font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {barang?.deskripsi_singkat ||
                                                        '-'}
                                                </dd>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                        Kategori
                                                    </dt>
                                                    <dd className="mt-0.5 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                        {kategoriBarang}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                        Status Barang
                                                    </dt>
                                                    <dd className="mt-0.5 font-medium text-emerald-700 dark:text-[#a6e3a1]">
                                                        {barang?.status_barang ||
                                                            '-'}
                                                    </dd>
                                                </div>
                                            </div>
                                            <div>
                                                <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Lokasi Ditemukan
                                                </dt>
                                                <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {barang?.lokasi_ditemukan ||
                                                        '-'}
                                                </dd>
                                            </div>
                                            {barang?.ciri_khusus && (
                                                <div className="rounded-lg border border-amber-500/25 bg-amber-50/70 p-2.5 dark:border-[#f9e2af]/25 dark:bg-[#f9e2af]/10">
                                                    <dt className="font-semibold uppercase tracking-wider text-amber-800 dark:text-[#f9e2af]">
                                                        Ciri Khusus (Privat)
                                                    </dt>
                                                    <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                        {barang.ciri_khusus}
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>
                                    </section>

                                    {/* Sub-Panel Tengah: Data Pengajuan Klaim */}
                                    <section className="glass-sub flex flex-col gap-3 rounded-xl border p-4">
                                        <div className="flex items-center justify-between border-b border-slate-900/[0.08] pb-2.5 dark:border-white/[0.08]">
                                            <h3 className="text-sm font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                2. Data Pengajuan Klaim
                                            </h3>
                                            <span className="font-mono text-xs text-[#1e66f5] dark:text-[#ff9e64]">
                                                ID #{klaim?.id_klaim ?? '-'}
                                            </span>
                                        </div>

                                        <ImageBox
                                            src={fotoBuktiUrl}
                                            alt="Foto bukti kepemilikan pengklaim"
                                            emptyLabel="Foto bukti belum tersedia"
                                        />

                                        <dl className="space-y-2 text-xs">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                        Nama Pengklaim
                                                    </dt>
                                                    <dd className="mt-0.5 font-medium text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                        {mahasiswa?.nama || '-'}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                        NIM Pengklaim
                                                    </dt>
                                                    <dd className="mt-0.5 font-mono text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                        {klaim?.nim_pengklaim ||
                                                            '-'}
                                                    </dd>
                                                </div>
                                            </div>
                                            <div>
                                                <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Email Pengklaim
                                                </dt>
                                                <dd className="mt-0.5 break-all text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {mahasiswa?.email || '-'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Tanggal Pengajuan
                                                </dt>
                                                <dd className="mt-0.5 text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    {formatTanggal(
                                                        klaim?.tanggal_klaim,
                                                    )}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Deskripsi Ciri Khusus
                                                </dt>
                                                <dd className="mt-1 rounded-lg border border-slate-900/[0.08] bg-white/60 p-2.5 text-xs leading-relaxed text-[#1e1e2e] dark:border-white/[0.08] dark:bg-black/30 dark:text-[#f5f5f5]">
                                                    {klaim?.deskripsi_ciri ||
                                                        '-'}
                                                </dd>
                                            </div>
                                        </dl>
                                    </section>

                                    {/* Sub-Panel Kanan: Form Keputusan (LF-BR-02) */}
                                    <section className="glass-sub flex flex-col justify-between gap-4 rounded-xl border p-4">
                                        <form
                                            id="verifikasi-klaim-form"
                                            onSubmit={handleSubmit}
                                            className="flex flex-1 flex-col gap-4"
                                        >
                                            <div className="border-b border-slate-900/[0.08] pb-2.5 dark:border-white/[0.08]">
                                                <h3 className="text-sm font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                    3. Form Keputusan (LF-BR-02)
                                                </h3>
                                                <p className="mt-0.5 text-[11px] text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Keputusan otomatis mengirim
                                                    notifikasi email ke
                                                    pengklaim.
                                                </p>
                                            </div>

                                            {isDikembalikan && (
                                                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-[#be123c] dark:border-[#f38ba8]/40 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]">
                                                    <p className="font-semibold">
                                                        409 Conflict — Status
                                                        Sudah Dikembalikan
                                                    </p>
                                                    <p className="mt-1">
                                                        Barang pada klaim ini
                                                        telah diserahterimakan
                                                        dan tidak dapat
                                                        diverifikasi ulang.
                                                    </p>
                                                </div>
                                            )}

                                            {!isDiajukan && !isDikembalikan && (
                                                <div className="rounded-lg border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                                                    <p className="font-semibold">
                                                        Klaim sudah berstatus{' '}
                                                        {klaim?.status_klaim}
                                                    </p>
                                                    {klaim?.alasan_penolakan && (
                                                        <p className="mt-1">
                                                            Alasan:{' '}
                                                            {
                                                                klaim.alasan_penolakan
                                                            }
                                                        </p>
                                                    )}
                                                    {isDisetujui && (
                                                        <Link
                                                            href={route(
                                                                'admin.pengembalian.index',
                                                                {
                                                                    klaim: klaim.id_klaim,
                                                                },
                                                            )}
                                                            className="mt-2 inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 dark:bg-[#a6e3a1] dark:text-[#090909]"
                                                        >
                                                            Lanjut ke
                                                            Pengembalian →
                                                        </Link>
                                                    )}
                                                </div>
                                            )}

                                            {localError && (
                                                <div
                                                    role="alert"
                                                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs font-medium text-[#be123c] dark:border-[#f38ba8]/40 dark:bg-[#f38ba8]/10 dark:text-[#f38ba8]"
                                                >
                                                    {localError}
                                                </div>
                                            )}

                                            {/* Pilihan Radio Keputusan */}
                                            <div>
                                                <span className="block text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    Keputusan Verifikasi{' '}
                                                    <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                                        *
                                                    </span>
                                                </span>
                                                <div
                                                    role="radiogroup"
                                                    aria-label="Keputusan Verifikasi"
                                                    className="mt-2 space-y-2"
                                                >
                                                    <label
                                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                                                            !isDiajukan
                                                                ? 'cursor-not-allowed opacity-50'
                                                                : keputusan ===
                                                                    statusDisetujui
                                                                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1] dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1]'
                                                                  : 'border-[#ccd0da] bg-white/60 text-[#1e1e2e] hover:border-emerald-500/50 dark:border-white/[0.10] dark:bg-black/25 dark:text-[#f5f5f5]'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="keputusan"
                                                            value={
                                                                statusDisetujui
                                                            }
                                                            disabled={
                                                                !isDiajukan
                                                            }
                                                            checked={
                                                                keputusan ===
                                                                statusDisetujui
                                                            }
                                                            onChange={() => {
                                                                setKeputusan(
                                                                    statusDisetujui,
                                                                );
                                                                setLocalError(
                                                                    '',
                                                                );
                                                            }}
                                                            className="h-4 w-4 border-[#ccd0da] text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <span>
                                                            Setuju (
                                                            {statusDisetujui})
                                                        </span>
                                                    </label>

                                                    <label
                                                        className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                                                            !isDiajukan
                                                                ? 'cursor-not-allowed opacity-50'
                                                                : keputusan ===
                                                                    statusDitolak
                                                                  ? 'border-rose-500 bg-rose-500/10 text-[#be123c] dark:border-[#f38ba8] dark:bg-[#f38ba8]/15 dark:text-[#f38ba8]'
                                                                  : 'border-[#ccd0da] bg-white/60 text-[#1e1e2e] hover:border-rose-500/50 dark:border-white/[0.10] dark:bg-black/25 dark:text-[#f5f5f5]'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="keputusan"
                                                            value={
                                                                statusDitolak
                                                            }
                                                            disabled={
                                                                !isDiajukan
                                                            }
                                                            checked={
                                                                keputusan ===
                                                                statusDitolak
                                                            }
                                                            onChange={() => {
                                                                setKeputusan(
                                                                    statusDitolak,
                                                                );
                                                                setLocalError(
                                                                    '',
                                                                );
                                                            }}
                                                            className="h-4 w-4 border-[#ccd0da] text-[#e11d48] focus:ring-[#e11d48]"
                                                        />
                                                        <span>
                                                            Tolak (
                                                            {statusDitolak})
                                                        </span>
                                                    </label>
                                                </div>
                                            </div>

                                            {/* Textarea Alasan Penolakan */}
                                            <div className="flex-1">
                                                <label
                                                    htmlFor="modal_alasan_penolakan"
                                                    className="block text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]"
                                                >
                                                    Alasan Penolakan{' '}
                                                    {keputusan ===
                                                        statusDitolak && (
                                                        <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                                            * (Wajib)
                                                        </span>
                                                    )}
                                                </label>
                                                <textarea
                                                    id="modal_alasan_penolakan"
                                                    name="alasan_penolakan"
                                                    rows={4}
                                                    disabled={
                                                        !isDiajukan ||
                                                        keputusan !==
                                                            statusDitolak
                                                    }
                                                    value={alasanPenolakan}
                                                    onChange={(e) => {
                                                        setAlasanPenolakan(
                                                            e.target.value,
                                                        );
                                                        setLocalError('');
                                                    }}
                                                    placeholder={
                                                        keputusan ===
                                                        statusDitolak
                                                            ? 'Tuliskan alasan penolakan yang jelas (minimal 5 karakter)...'
                                                            : 'Aktif otomatis jika memilih keputusan Tolak.'
                                                    }
                                                    className="mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-white/75 px-3 py-2 text-xs text-[#1e1e2e] placeholder-[#8c8fa1] transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 disabled:cursor-not-allowed disabled:opacity-55 dark:border-white/[0.12] dark:bg-black/35 dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
                                                />
                                            </div>

                                            {/* Tombol Aksi */}
                                            <div className="flex items-center justify-end gap-2.5 border-t border-slate-900/[0.08] pt-3 dark:border-white/[0.08]">
                                                <button
                                                    type="button"
                                                    disabled={submitting}
                                                    onClick={onClose}
                                                    className="rounded-lg border border-[#ccd0da] px-3.5 py-2 text-xs font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] disabled:opacity-50 dark:border-[#3f3f3f] dark:text-[#f5f5f5] dark:hover:bg-[#2a2a2a]"
                                                >
                                                    Batal
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        !isDiajukan ||
                                                        submitting
                                                    }
                                                    className="rounded-lg bg-[#1e66f5] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                                                >
                                                    {submitting
                                                        ? 'Menyimpan...'
                                                        : 'Simpan Keputusan'}
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
