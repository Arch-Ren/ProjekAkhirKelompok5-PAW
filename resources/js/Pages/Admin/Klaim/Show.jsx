import { useState } from 'react';
import { Link } from '@inertiajs/react';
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

function labelMetode(metode) {
    if (metode === 'qr_form' || metode === 'Scan QR') {
        return 'QR Form (Google Form)';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM (Kartu Tanda Mahasiswa)';
    }

    return metode || '-';
}

function FotoPreview({ path, alt, emptyLabel }) {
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
                    {emptyLabel}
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
        <div className="space-y-2">
            <div className="overflow-hidden rounded-xl border border-[#313244] bg-[#11111b]">
                <img
                    src={url}
                    alt={alt}
                    onError={() => setFailed(true)}
                    className="max-h-64 w-full object-contain"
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
    klaim,
    statusKlaim = {},
    ringkasanBarang = { jumlah_klaim_lain: 0, sudah_ada_disetujui: false },
}) {
    const barang = klaim?.barang_temuan ?? null;
    const mahasiswa = klaim?.mahasiswa ?? null;
    const serahTerima = klaim?.serah_terima ?? null;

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

    const siapSerahTerima =
        klaim?.status_klaim === statusKlaim.DISETUJUI && !serahTerima;

    return (
        <MainLayout title={`Detail Klaim — ${klaim?.kode_klaim ?? ''}`}>
            <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-6 2xl:px-8">
                {/* Baris Navigasi & Judul */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <Link
                            href={route('admin.klaim.index')}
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
                            <span>Kembali ke Daftar Klaim</span>
                        </Link>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                            <h1 className="text-xl font-bold tracking-tight text-[#cdd6f4] sm:text-2xl">
                                Detail Klaim
                            </h1>
                            <span
                                className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeClass}`}
                            >
                                {klaim?.status_klaim || '-'}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#a6adc8]">
                            Kode Klaim{' '}
                            <span className="font-mono font-semibold text-[#b4befe]">
                                {klaim?.kode_klaim || '-'}
                            </span>{' '}
                            • Diajukan pada {formatTanggal(klaim?.tanggal_klaim)}
                        </p>
                    </div>

                    {/* Tombol Aksi Kontekstual */}
                    <div className="flex flex-wrap items-center gap-2">
                        {siapSerahTerima && (
                            <Link
                                href={route('admin.serah-terima.create', {
                                    klaim: klaim.id_klaim,
                                })}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#a6e3a1] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#94e2d5]"
                            >
                                <span>Catat Serah Terima</span>
                            </Link>
                        )}

                        {serahTerima && (
                            <Link
                                href={route(
                                    'admin.serah-terima.show',
                                    serahTerima.id_serah_terima,
                                )}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#89b4fa] px-4 py-2 text-sm font-semibold text-[#11111b] shadow-sm transition hover:bg-[#b4befe]"
                            >
                                <span>Lihat Bukti Serah Terima</span>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Peringatan jika ada klaim lain yang sudah disetujui untuk barang yang sama */}
                {klaim?.status_klaim === statusKlaim.DIAJUKAN &&
                    ringkasanBarang?.sudah_ada_disetujui && (
                        <div className="rounded-xl border border-[#f9e2af]/30 bg-[#f9e2af]/10 px-4 py-3 text-sm text-[#f9e2af]">
                            Barang temuan ini sudah memiliki klaim lain yang
                            berstatus{' '}
                            <span className="font-semibold">Disetujui</span>.
                            Sesuai aturan bisnis, satu barang hanya boleh
                            memiliki satu klaim disetujui.
                        </div>
                    )}

                {/* Perbandingan Berdampingan: Detail Klaim (Kiri) vs Detail Barang Privat (Kanan) */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Kartu Kiri: Detail Pengajuan Klaim */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                        <div className="flex items-center justify-between border-b border-[#313244] pb-4">
                            <div>
                                <h2 className="text-base font-semibold text-[#cdd6f4]">
                                    Data Pengajuan Klaim
                                </h2>
                                <p className="mt-0.5 text-xs text-[#a6adc8]">
                                    Informasi pengklaim dan bukti kepemilikan
                                    yang diajukan.
                                </p>
                            </div>
                            <span className="rounded-md border border-[#313244] bg-[#1e1e2e] px-2.5 py-1 font-mono text-xs text-[#b4befe]">
                                #{klaim?.id_klaim}
                            </span>
                        </div>

                        {/* Identitas Pengklaim (dari tabel mahasiswa) */}
                        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Nama Pengklaim
                                </dt>
                                <dd className="mt-1 font-medium text-[#cdd6f4]">
                                    {mahasiswa?.nama || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    NIM Pengklaim
                                </dt>
                                <dd className="mt-1 font-mono text-[#cdd6f4]">
                                    {klaim?.nim_pengklaim || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Program Studi
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {mahasiswa?.prodi || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Email Mahasiswa
                                </dt>
                                <dd className="mt-1 break-all text-[#cdd6f4]">
                                    {mahasiswa?.email || '-'}
                                </dd>
                            </div>
                        </dl>

                        {/* Deskripsi Ciri Pengklaim */}
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Deskripsi Ciri dari Pengklaim
                            </h3>
                            <div className="mt-2 whitespace-pre-line rounded-xl border border-[#313244] bg-[#1e1e2e]/80 p-4 text-sm leading-relaxed text-[#cdd6f4]">
                                {klaim?.deskripsi_ciri || '-'}
                            </div>
                        </div>

                        {/* Foto Bukti */}
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Foto Bukti Kepemilikan
                            </h3>
                            <FotoPreview
                                path={klaim?.foto_bukti}
                                alt={`Foto bukti klaim ${klaim?.kode_klaim}`}
                                emptyLabel="Pratinjau foto bukti belum tersedia di storage."
                            />
                        </div>

                        {/* Alasan Penolakan (jika ada / status Ditolak) */}
                        {(klaim?.status_klaim === statusKlaim.DITOLAK ||
                            klaim?.alasan_penolakan) && (
                            <div className="rounded-xl border border-[#f38ba8]/30 bg-[#f38ba8]/10 p-4">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#f38ba8]">
                                    Alasan Penolakan
                                </h3>
                                <p className="mt-1.5 whitespace-pre-line text-sm text-[#cdd6f4]">
                                    {klaim?.alasan_penolakan || '-'}
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Kartu Kanan: Detail Barang Temuan (termasuk ciri_khusus & penemu yang privat) */}
                    <section className="flex flex-col gap-5 rounded-2xl border border-[#313244] bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#313244] pb-4">
                            <div>
                                <h2 className="text-base font-semibold text-[#cdd6f4]">
                                    Data Barang Temuan
                                </h2>
                                <p className="mt-0.5 text-xs text-[#a6adc8]">
                                    Cocokkan ciri khusus privat barang dengan
                                    klaim di sebelah kiri.
                                </p>
                            </div>
                            <span className="rounded-full border border-[#cba6f7]/30 bg-[#cba6f7]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#cba6f7]">
                                Privat Admin
                            </span>
                        </div>

                        {/* Ciri Khusus Privat (disorot di atas agar mudah dibandingkan) */}
                        <div className="rounded-xl border border-[#cba6f7]/30 bg-[#cba6f7]/10 p-4">
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#cba6f7]">
                                    Ciri Khusus Barang (Privat)
                                </h3>
                                <span className="text-[11px] text-[#a6adc8]">
                                    Tidak tampil di katalog publik
                                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#cdd6f4]">
                                {barang?.ciri_khusus ||
                                    'Tidak ada catatan ciri khusus.'}
                            </p>
                        </div>

                        {/* Ringkasan Info Barang */}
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

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Status Barang
                                </dt>
                                <dd className="mt-1 font-medium text-[#cdd6f4]">
                                    {barang?.status_barang || '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                    Klaim Lain untuk Barang Ini
                                </dt>
                                <dd className="mt-1 text-[#cdd6f4]">
                                    {ringkasanBarang?.jumlah_klaim_lain ?? 0}{' '}
                                    klaim lain
                                </dd>
                            </div>
                        </dl>

                        {/* Foto Barang */}
                        <div>
                            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Foto Barang Temuan
                            </h3>
                            <FotoPreview
                                path={barang?.foto_barang}
                                alt={`Foto barang ${barang?.deskripsi_singkat ?? ''}`}
                                emptyLabel="Pratinjau foto barang belum tersedia di storage."
                            />
                        </div>

                        {/* Data Penemu (Privat) */}
                        <div className="rounded-xl border border-[#313244] bg-[#1e1e2e]/70 p-4">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a6adc8]">
                                Data Penemu (Privat)
                            </h3>
                            <dl className="mt-2.5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs text-[#a6adc8]">
                                        Nama Penemu
                                    </dt>
                                    <dd className="mt-0.5 font-medium text-[#cdd6f4]">
                                        {barang?.nama_penemu || '-'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-[#a6adc8]">
                                        Status Penemu
                                    </dt>
                                    <dd className="mt-0.5 text-[#cdd6f4]">
                                        {barang?.status_penemu || '-'}
                                        {barang?.nim_penemu
                                            ? ` (${barang.nim_penemu})`
                                            : ''}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </section>
                </div>

                {/* Ringkasan Serah Terima jika barang sudah diserahkan */}
                {serahTerima && (
                    <section className="flex flex-col gap-4 rounded-2xl border border-[#89b4fa]/30 bg-[#181825] p-5 shadow-xl shadow-[#11111b]/40 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div className="space-y-1">
                            <h2 className="text-sm font-semibold text-[#89b4fa]">
                                Barang Sudah Diserahterimakan
                            </h2>
                            <p className="text-xs text-[#a6adc8]">
                                Diambil oleh NIM{' '}
                                <span className="font-mono text-[#cdd6f4]">
                                    {serahTerima.nim_pengambil}
                                </span>{' '}
                                melalui{' '}
                                <span className="font-medium text-[#cdd6f4]">
                                    {labelMetode(serahTerima.metode_validasi)}
                                </span>{' '}
                                pada {formatWaktu(serahTerima.waktu_serah_terima)}.
                            </p>
                        </div>

                        <Link
                            href={route(
                                'admin.serah-terima.show',
                                serahTerima.id_serah_terima,
                            )}
                            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#89b4fa]/40 bg-[#89b4fa]/15 px-4 py-2 text-xs font-semibold text-[#89b4fa] transition hover:border-[#89b4fa]/70 hover:bg-[#89b4fa]/25"
                        >
                            Buka Bukti Serah Terima
                        </Link>
                    </section>
                )}

                {/* Info tahapan verifikasi saat status masih Diajukan */}
                {klaim?.status_klaim === statusKlaim.DIAJUKAN && (
                    <div className="rounded-xl border border-dashed border-[#45475a] bg-[#181825]/60 px-4 py-3 text-xs text-[#a6adc8]">
                        Tombol verifikasi{' '}
                        <span className="font-medium text-[#a6e3a1]">
                            Setujui
                        </span>{' '}
                        dan{' '}
                        <span className="font-medium text-[#f38ba8]">
                            Tolak
                        </span>{' '}
                        akan ditambahkan di halaman ini pada tahap update
                        verifikasi klaim.
                    </div>
                )}
            </div>
        </MainLayout>
    );
}
