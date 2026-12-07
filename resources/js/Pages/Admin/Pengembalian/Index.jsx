import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useForm, usePage } from '@inertiajs/react';
import BuktiSerahTerimaModal from '@/Components/BuktiSerahTerimaModal';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MainLayout from '@/Layouts/MainLayout';
import { formatWaktu } from '@/utils/dateTime';

function QrCodePlaceholder() {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#1e66f5]/40 bg-white/85 p-4 text-center dark:border-[#ff9e64]/40 dark:bg-black/40">
            <svg
                viewBox="0 0 120 120"
                className="h-32 w-32 text-[#1e1e2e] dark:text-[#f5f5f5]"
                fill="currentColor"
                aria-label="QR Code Formulir Pengambilan Barang"
            >
                {/* Finder top-left */}
                <path d="M8 8h32v32H8V8zm6 6v20h20V14H14zm5 5h10v10H19V19z" />
                {/* Finder top-right */}
                <path d="M80 8h32v32H80V8zm6 6v20h20V14H86zm5 5h10v10H91V19z" />
                {/* Finder bottom-left */}
                <path d="M8 80h32v32H8V80zm6 6v20h20V86H14zm5 5h10v10H19V91z" />
                {/* Pattern modules */}
                <rect x="48" y="10" width="6" height="6" />
                <rect x="60" y="10" width="6" height="6" />
                <rect x="54" y="18" width="6" height="6" />
                <rect x="66" y="18" width="6" height="6" />
                <rect x="48" y="28" width="6" height="6" />
                <rect x="60" y="28" width="12" height="6" />
                <rect x="10" y="48" width="6" height="6" />
                <rect x="22" y="48" width="12" height="6" />
                <rect x="42" y="48" width="12" height="6" />
                <rect x="60" y="48" width="6" height="6" />
                <rect x="74" y="48" width="12" height="6" />
                <rect x="94" y="48" width="18" height="6" />
                <rect x="16" y="60" width="12" height="6" />
                <rect x="34" y="60" width="6" height="6" />
                <rect x="48" y="60" width="18" height="6" />
                <rect x="74" y="60" width="6" height="12" />
                <rect x="88" y="60" width="12" height="6" />
                <rect x="106" y="60" width="6" height="12" />
                <rect x="48" y="74" width="6" height="12" />
                <rect x="60" y="74" width="12" height="6" />
                <rect x="80" y="78" width="12" height="6" />
                <rect x="98" y="78" width="14" height="6" />
                <rect x="48" y="92" width="18" height="6" />
                <rect x="74" y="92" width="6" height="14" />
                <rect x="86" y="92" width="12" height="6" />
                <rect x="104" y="92" width="8" height="20" />
                <rect x="54" y="104" width="12" height="8" />
                <rect x="86" y="104" width="12" height="8" />
            </svg>
            <p className="mt-2 text-xs font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                QR Code Google Form Pengambilan
            </p>
            <p className="mt-0.5 text-[11px] text-[#5c5f77] dark:text-[#a3a3a3]">
                Pos Keamanan FILKOM UB — Gedung F Lt. 1
            </p>
        </div>
    );
}

export default function Index({
    klaimDisetujui = [],
    riwayatPengembalian = [],
    metodeOptions = ['Scan QR', 'Scan KTM'],
    selectedKlaimId = null,
}) {
    const { flash } = usePage().props;
    const metodeQr = metodeOptions[0] ?? 'Scan QR';
    const metodeKtm = metodeOptions[1] ?? 'Scan KTM';

    const klaimAwal = selectedKlaimId
        ? klaimDisetujui.find(
              (k) => String(k.id_klaim) === String(selectedKlaimId),
          )
        : null;

    const [activeTab, setActiveTab] = useState(metodeQr);
    const [ktmScanInput, setKtmScanInput] = useState('');
    const [scanHint, setScanHint] = useState('');
    const [validating, setValidating] = useState(false);
    const [validationResult, setValidationResult] = useState(null);
    const [buktiSerahTerima, setBuktiSerahTerima] = useState(
        flash?.bukti_serah_terima ?? null,
    );

    const { data, setData, post, processing, errors, reset } = useForm({
        id_klaim: klaimAwal ? String(klaimAwal.id_klaim) : '',
        nama_pengambil: klaimAwal ? klaimAwal.nama_pengklaim : '',
        nim_pengambil: klaimAwal ? klaimAwal.nim_pengklaim : '',
        metode_validasi: metodeQr,
    });

    useEffect(() => {
        if (flash?.bukti_serah_terima) {
            setBuktiSerahTerima(flash.bukti_serah_terima);
            setValidationResult(null);
            setScanHint('');
            setKtmScanInput('');
            reset('id_klaim', 'nama_pengambil', 'nim_pengambil');
        }
    }, [flash?.bukti_serah_terima]);

    const handleTabChange = (metode) => {
        setActiveTab(metode);
        setData('metode_validasi', metode);
        setValidationResult(null);
        setScanHint('');
    };

    const handleFieldChange = (field, value) => {
        setData(field, value);
        setValidationResult(null);
    };

    const applyKlaimToForm = (klaim) => {
        setData((prev) => ({
            ...prev,
            id_klaim: String(klaim.id_klaim),
            nama_pengambil: klaim.nama_pengklaim,
            nim_pengambil: klaim.nim_pengklaim,
            metode_validasi: activeTab,
        }));
        setValidationResult(null);
    };

    // Tab 1: Muat Respons Google Form dari klaim Disetujui terbaru
    const handleMuatGoogleForm = () => {
        if (klaimDisetujui.length === 0) {
            setScanHint(
                'Belum ada klaim berstatus Disetujui di database. Setujui klaim terlebih dahulu di menu Klaim.',
            );
            return;
        }

        const currentIndex = klaimDisetujui.findIndex(
            (k) => String(k.id_klaim) === String(data.id_klaim),
        );
        const nextKlaim =
            klaimDisetujui[(currentIndex + 1) % klaimDisetujui.length];

        applyKlaimToForm(nextKlaim);
        setScanHint(
            `Respons Google Form dimuat: [${nextKlaim.kode_klaim}] ${nextKlaim.nama_pengklaim} (${nextKlaim.nim_pengklaim}) — klik "Validasi Pengambil" untuk memverifikasi.`,
        );
    };

    // Tab 2: Pemindaian KTM oleh satpam berdasarkan NIM
    const handleScanKtm = (e) => {
        e.preventDefault();
        const nim = ktmScanInput.trim();
        if (!nim) {
            setScanHint('Masukkan atau pindai NIM pada KTM terlebih dahulu.');
            return;
        }

        const matched = klaimDisetujui.find(
            (k) => k.nim_pengklaim.toLowerCase() === nim.toLowerCase(),
        );

        if (matched) {
            applyKlaimToForm(matched);
            setScanHint(
                `KTM terbaca: ${matched.nama_pengklaim} (${matched.nim_pengklaim}) cocok dengan klaim ${matched.kode_klaim}. Klik "Validasi Pengambil".`,
            );
        } else {
            setData((prev) => ({
                ...prev,
                nim_pengambil: nim,
                metode_validasi: metodeKtm,
            }));
            setValidationResult(null);
            setScanHint(
                `NIM ${nim} diisi ke form. Tidak ditemukan klaim Disetujui otomatis — lengkapi ID Klaim & Nama lalu klik "Validasi Pengambil".`,
            );
        }
    };

    // Baris Validasi Identitas (LF-BR-01) -> PengembalianController::validasiPengambil()
    const handleValidasiPengambil = async () => {
        setValidating(true);
        setValidationResult(null);

        try {
            const response = await axios.post(
                route('admin.pengembalian.validasi'),
                {
                    id_klaim: data.id_klaim,
                    nama_pengambil: data.nama_pengambil,
                    nim_pengambil: data.nim_pengambil,
                },
            );
            setValidationResult(response.data);
        } catch (error) {
            setValidationResult({
                cocok: false,
                badge: 'TIDAK COCOK / Belum Disetujui',
                message:
                    error?.response?.data?.message ||
                    'Terjadi kesalahan saat memvalidasi identitas pengambil.',
            });
        } finally {
            setValidating(false);
        }
    };

    // Konfirmasi Serah Terima Barang (wajib disabled bila belum Cocok)
    const handleKonfirmasi = (e) => {
        e.preventDefault();
        if (!validationResult?.cocok || processing) {
            return;
        }

        post(route('admin.pengembalian.store'), {
            preserveScroll: true,
        });
    };

    const isValidatedCocok = validationResult?.cocok === true;

    const inputClass =
        'glass-sub mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64] dark:focus:ring-[#ff9e64]/40';

    return (
        <MainLayout title="Pengembalian Barang">
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Header Halaman */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                            Pengembalian &amp; Serah Terima Barang
                        </h1>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                            Validasi identitas pengambil melalui Scan QR (Google
                            Form) atau Scan KTM sebelum mencatat serah terima
                            barang (UC-09 / LF-BR-01).
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('admin.serah-terima.index')}
                            className="glass-control inline-flex items-center rounded-lg border px-3.5 py-2 text-xs font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:text-[#1d4ed8] sm:text-sm dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/50 dark:hover:text-[#ff9e64]"
                        >
                            Arsip Serah Terima →
                        </Link>
                    </div>
                </div>

                {/* Grid Utama: Kiri (Metode Validasi + Antrean Klaim Disetujui) & Kanan (Form Identitas + Validasi + Konfirmasi) */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Kolom Kiri: Tab Pilihan Metode Validasi */}
                    <section className="glass-surface flex flex-col gap-5 rounded-2xl border p-5 sm:p-6 lg:col-span-5">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                1. Metode Validasi Pengambil
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Pilih metode verifikasi kehadiran pemilik di Pos
                                Keamanan Gedung F Lantai 1.
                            </p>
                        </div>

                        {/* Tab MetodeValidasi */}
                        <div
                            role="tablist"
                            aria-label="Pilihan Metode Validasi"
                            className="grid grid-cols-2 gap-2 rounded-xl border border-slate-900/[0.08] bg-white/40 p-1.5 dark:border-white/[0.08] dark:bg-black/25"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === metodeQr}
                                onClick={() => handleTabChange(metodeQr)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                                    activeTab === metodeQr
                                        ? 'bg-[#1e66f5] text-white shadow-sm dark:bg-[#ff9e64] dark:text-[#090909]'
                                        : 'text-[#4c4f69] hover:text-[#1e1e2e] dark:text-[#a3a3a3] dark:hover:text-[#f5f5f5]'
                                }`}
                            >
                                Scan QR (Google Form)
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === metodeKtm}
                                onClick={() => handleTabChange(metodeKtm)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                                    activeTab === metodeKtm
                                        ? 'bg-[#1e66f5] text-white shadow-sm dark:bg-[#ff9e64] dark:text-[#090909]'
                                        : 'text-[#4c4f69] hover:text-[#1e1e2e] dark:text-[#a3a3a3] dark:hover:text-[#f5f5f5]'
                                }`}
                            >
                                Scan KTM
                            </button>
                        </div>

                        {/* Konten Tab 1: Scan QR (Google Form) */}
                        {activeTab === metodeQr && (
                            <div className="space-y-4">
                                <QrCodePlaceholder />
                                <p className="text-xs leading-relaxed text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Minta mahasiswa memindai QR Code Formulir
                                    Pengambilan di pos keamanan, lalu klik
                                    tombol di bawah untuk memuat respons terbaru
                                    dari Google Form.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleMuatGoogleForm}
                                    className="w-full rounded-lg border border-[#1e66f5]/45 bg-[#eff6ff] px-4 py-2.5 text-sm font-semibold text-[#1d4ed8] transition hover:border-[#1e66f5] hover:bg-[#dbeafe] dark:border-[#ff9e64]/45 dark:bg-[#ff9e64]/15 dark:text-[#ff9e64] dark:hover:border-[#ff9e64] dark:hover:bg-[#ff9e64]/25"
                                >
                                    Muat Respons Google Form
                                </button>
                            </div>
                        )}

                        {/* Konten Tab 2: Scan KTM */}
                        {activeTab === metodeKtm && (
                            <form onSubmit={handleScanKtm} className="space-y-4">
                                <div className="rounded-xl border border-dashed border-[#1e66f5]/40 bg-white/60 p-4 dark:border-[#ff9e64]/40 dark:bg-black/30">
                                    <p className="text-xs font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                        Area Pemindaian KTM oleh Satpam
                                    </p>
                                    <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                        Arahkan barcode scanner KTM atau ketik
                                        NIM yang tertera pada KTM fisik
                                        mahasiswa.
                                    </p>
                                    <div className="mt-3 flex gap-2">
                                        <input
                                            type="text"
                                            value={ktmScanInput}
                                            onChange={(e) =>
                                                setKtmScanInput(e.target.value)
                                            }
                                            placeholder="Pindai / ketik NIM pada KTM..."
                                            className="glass-sub block w-full rounded-lg border px-3 py-2 font-mono text-sm text-[#1e1e2e] placeholder-[#8c8fa1] focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 dark:text-[#f5f5f5] dark:placeholder-[#737373] dark:focus:border-[#ff9e64]"
                                        />
                                        <button
                                            type="submit"
                                            className="shrink-0 rounded-lg bg-[#1e66f5] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#ff9e64] dark:text-[#090909] dark:hover:bg-[#ffb48a]"
                                        >
                                            Pindai KTM
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}

                        {scanHint && (
                            <div className="rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] px-3.5 py-2.5 text-xs text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/10 dark:text-[#ff9e64]">
                                {scanHint}
                            </div>
                        )}

                        {/* Daftar Ringkas Klaim Siap Diambil (Status Disetujui) */}
                        <div className="border-t border-slate-900/[0.08] pt-4 dark:border-white/[0.08]">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                Klaim Disetujui Siap Diambil (
                                {klaimDisetujui.length})
                            </p>
                            {klaimDisetujui.length === 0 ? (
                                <p className="mt-2 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Tidak ada klaim berstatus Disetujui yang
                                    menunggu pengambilan.
                                </p>
                            ) : (
                                <ul className="mt-2 space-y-1.5">
                                    {klaimDisetujui.map((k) => (
                                        <li key={k.id_klaim}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    applyKlaimToForm(k)
                                                }
                                                className="glass-sub flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition hover:border-[#1e66f5]/50 dark:hover:border-[#ff9e64]/50"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                                        <span className="font-mono text-[#1e66f5] dark:text-[#ff9e64]">
                                                            #{k.id_klaim} (
                                                            {k.kode_klaim})
                                                        </span>{' '}
                                                        — {k.deskripsi_singkat}
                                                    </p>
                                                    <p className="text-[11px] text-[#5c5f77] dark:text-[#a3a3a3]">
                                                        {k.nama_pengklaim} •{' '}
                                                        <span className="font-mono">
                                                            {k.nim_pengklaim}
                                                        </span>
                                                    </p>
                                                </div>
                                                <span className="shrink-0 text-[11px] font-medium text-[#1e66f5] dark:text-[#ff9e64]">
                                                    Isi
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>

                    {/* Kolom Kanan: Form Data Identitas Pengambil + Validasi (LF-BR-01) + Konfirmasi */}
                    <section className="glass-surface flex flex-col justify-between gap-6 rounded-2xl border p-5 sm:p-6 lg:col-span-7">
                        <form
                            onSubmit={handleKonfirmasi}
                            className="space-y-5"
                        >
                            <div className="border-b border-[#e6e9ef] pb-3 dark:border-[#2a2a2a]">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                        2. Data Identitas Pengambil &amp;
                                        Validasi (LF-BR-01)
                                    </h2>
                                    <span className="rounded-full border border-[#1e66f5]/30 bg-[#dbeafe] px-2.5 py-0.5 text-xs font-semibold text-[#1d4ed8] dark:border-[#ff9e64]/30 dark:bg-[#ff9e64]/15 dark:text-[#ff9e64]">
                                        Metode: {data.metode_validasi}
                                    </span>
                                </div>
                                <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Lengkapi data pengambil lalu tekan{' '}
                                    <strong>Validasi Pengambil</strong>.
                                    Tombol konfirmasi hanya aktif bila status
                                    validasi <strong>Cocok</strong>.
                                </p>
                            </div>

                            {/* Input ID Klaim * */}
                            <div>
                                <InputLabel
                                    htmlFor="id_klaim"
                                    className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                                >
                                    ID Klaim{' '}
                                    <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                        *
                                    </span>
                                </InputLabel>
                                <input
                                    id="id_klaim"
                                    type="text"
                                    name="id_klaim"
                                    value={data.id_klaim}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            'id_klaim',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Masukkan ID Klaim atau Kode Klaim (misal: 3 atau KLM-000003)"
                                    required
                                    className={`${inputClass} font-mono`}
                                />
                                <InputError
                                    message={errors.id_klaim}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            {/* Input Nama Pengambil * & NIM Pengambil * */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="nama_pengambil"
                                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                                    >
                                        Nama Pengambil{' '}
                                        <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                            *
                                        </span>
                                    </InputLabel>
                                    <input
                                        id="nama_pengambil"
                                        type="text"
                                        name="nama_pengambil"
                                        value={data.nama_pengambil}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                'nama_pengambil',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Andi Pratama"
                                        required
                                        className={inputClass}
                                    />
                                    <InputError
                                        message={errors.nama_pengambil}
                                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="nim_pengambil"
                                        className="!text-[#1e1e2e] dark:!text-[#f5f5f5]"
                                    >
                                        NIM Pengambil{' '}
                                        <span className="text-[#e11d48] dark:text-[#f38ba8]">
                                            *
                                        </span>
                                    </InputLabel>
                                    <input
                                        id="nim_pengambil"
                                        type="text"
                                        name="nim_pengambil"
                                        value={data.nim_pengambil}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                'nim_pengambil',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: 235150600111003"
                                        required
                                        className={`${inputClass} font-mono`}
                                    />
                                    <InputError
                                        message={errors.nim_pengambil}
                                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                    />
                                </div>
                            </div>

                            {/* Baris Validasi Identitas (LF-BR-01) */}
                            <div className="rounded-xl border border-slate-900/[0.08] bg-white/45 p-4 dark:border-white/[0.08] dark:bg-black/25">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <button
                                        type="button"
                                        onClick={handleValidasiPengambil}
                                        disabled={validating}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1e66f5] bg-[#1e66f5]/10 px-4 py-2 text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#1e66f5] hover:text-white disabled:opacity-50 dark:border-[#ff9e64] dark:bg-[#ff9e64]/15 dark:text-[#ff9e64] dark:hover:bg-[#ff9e64] dark:hover:text-[#090909]"
                                    >
                                        {validating
                                            ? 'Memvalidasi...'
                                            : 'Validasi Pengambil'}
                                    </button>

                                    {/* Badge Status Validasi */}
                                    {validationResult ? (
                                        <span
                                            role="status"
                                            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                                                validationResult.cocok
                                                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-[#a6e3a1]/45 dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1]'
                                                    : 'border-rose-500/40 bg-rose-500/15 text-[#be123c] dark:border-[#f38ba8]/45 dark:bg-[#f38ba8]/15 dark:text-[#f38ba8]'
                                            }`}
                                        >
                                            {validationResult.badge}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center rounded-full border border-[#ccd0da] bg-[#f8fafc] px-3 py-1 text-xs font-medium text-[#5c5f77] dark:border-[#3f3f3f] dark:bg-black/30 dark:text-[#a3a3a3]">
                                            Belum divalidasi
                                        </span>
                                    )}
                                </div>

                                {validationResult?.message && (
                                    <p
                                        className={`mt-2.5 text-xs ${
                                            validationResult.cocok
                                                ? 'text-emerald-700 dark:text-[#a6e3a1]'
                                                : 'text-[#be123c] dark:text-[#f38ba8]'
                                        }`}
                                    >
                                        {validationResult.message}
                                    </p>
                                )}
                            </div>

                            {/* Catatan Permanen + Tombol Konfirmasi Serah Terima Barang */}
                            <div className="space-y-4 border-t border-[#e6e9ef] pt-5 dark:border-[#2a2a2a]">
                                <p className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                    Catatan serah terima bersifat permanen dan
                                    otomatis mengubah status{' '}
                                    <strong>Klaim</strong> serta{' '}
                                    <strong>Barang Temuan</strong> menjadi{' '}
                                    <span className="font-semibold text-[#1e66f5] dark:text-[#ff9e64]">
                                        Dikembalikan
                                    </span>
                                    .
                                </p>

                                <div className="flex flex-wrap items-center justify-end gap-3">
                                    <button
                                        type="submit"
                                        disabled={
                                            !isValidatedCocok || processing
                                        }
                                        className="w-full rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto dark:bg-[#a6e3a1] dark:text-[#090909] dark:hover:bg-[#94e2d5]"
                                    >
                                        {processing
                                            ? 'Mencatat Serah Terima...'
                                            : 'Konfirmasi Serah Terima Barang'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </section>
                </div>

                {/* Tabel Ringkas Riwayat Pengembalian Terbaru */}
                <section className="glass-surface overflow-hidden rounded-2xl border">
                    <div className="flex items-center justify-between border-b border-slate-900/[0.08] px-5 py-4 dark:border-white/[0.08]">
                        <div>
                            <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                                Riwayat Pengembalian Terbaru
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                Klik &ldquo;Lihat Bukti&rdquo; untuk menampilkan
                                atau mencetak ulang Modal Bukti Serah Terima.
                            </p>
                        </div>
                        <span className="text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                            {riwayatPengembalian.length} catatan
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full divide-y divide-slate-900/[0.08] text-left text-xs sm:text-sm dark:divide-white/[0.08]">
                            <thead className="glass-thead text-[11px] font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a3a3a3]">
                                <tr>
                                    <th className="px-4 py-3">
                                        ID Serah Terima
                                    </th>
                                    <th className="px-4 py-3">Klaim</th>
                                    <th className="px-4 py-3">Barang</th>
                                    <th className="px-4 py-3">Pengambil</th>
                                    <th className="px-4 py-3">Metode</th>
                                    <th className="px-4 py-3">Waktu</th>
                                    <th className="px-4 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.07]">
                                {riwayatPengembalian.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-8 text-center text-xs text-[#5c5f77] dark:text-[#a3a3a3]"
                                        >
                                            Belum ada riwayat pengembalian
                                            barang.
                                        </td>
                                    </tr>
                                ) : (
                                    riwayatPengembalian.map((row) => (
                                        <tr
                                            key={row.id_serah_terima}
                                            className="transition hover:bg-white/50 dark:hover:bg-white/[0.04]"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-[#1e66f5] dark:text-[#ff9e64]">
                                                ST-
                                                {String(
                                                    row.id_serah_terima,
                                                ).padStart(5, '0')}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono">
                                                #{row.id_klaim} (
                                                {row.kode_klaim})
                                            </td>
                                            <td className="max-w-xs truncate px-4 py-3">
                                                {row.deskripsi_singkat}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <p className="font-medium">
                                                    {row.nama_pengambil}
                                                </p>
                                                <p className="font-mono text-[11px] text-[#5c5f77] dark:text-[#a3a3a3]">
                                                    {row.nim_pengambil}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                {row.metode_validasi}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-xs text-[#5c5f77] dark:text-[#a3a3a3]">
                                                {formatWaktu(
                                                    row.waktu_serah_terima,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setBuktiSerahTerima(row)
                                                    }
                                                    className="inline-flex items-center rounded-md border border-[#1e66f5]/40 bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#1d4ed8] transition hover:bg-[#dbeafe] dark:border-[#ff9e64]/45 dark:bg-[#ff9e64]/15 dark:text-[#ff9e64] dark:hover:bg-[#ff9e64]/25"
                                                >
                                                    Lihat Bukti
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Modal Keluaran BuktiSerahTerima (SDD v1.0) */}
            <BuktiSerahTerimaModal
                bukti={buktiSerahTerima}
                onClose={() => setBuktiSerahTerima(null)}
            />
        </MainLayout>
    );
}
