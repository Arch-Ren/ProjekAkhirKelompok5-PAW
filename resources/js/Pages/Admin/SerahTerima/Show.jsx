import { Link, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';

function formatWaktuLengkap(value) {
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

function isQrMethod(metode) {
    return metode === 'qr_form' || metode === 'Scan QR';
}

function labelMetode(metode) {
    if (isQrMethod(metode)) {
        return 'QR Form (Google Form)';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM (Kartu Tanda Mahasiswa)';
    }

    return metode || '-';
}

export default function Show({ serahTerima }) {
    const { auth } = usePage().props;
    const namaPetugas =
        auth?.user?.nama_admin || auth?.user?.name || '_____________________';
    const nomorBukti = String(serahTerima?.id_serah_terima ?? 0).padStart(
        5,
        '0',
    );

    return (
        <MainLayout title={`Bukti Serah Terima — ${serahTerima?.kode_klaim ?? nomorBukti}`}>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:max-w-none print:p-0">
                {/* Header & Tombol Aksi (disembunyikan saat cetak) */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:hidden">
                    <div>
                        <Link
                            href={route('admin.serah-terima.index')}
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
                            <span>Kembali ke Daftar Serah Terima</span>
                        </Link>

                        <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                            Bukti Serah Terima
                        </h1>
                        <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                            No. {nomorBukti} • Kode Klaim{' '}
                            <span className="font-mono text-[#1e1e2e] dark:text-[#cdd6f4]">
                                {serahTerima?.kode_klaim || '-'}
                            </span>
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#1e66f5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/50 focus:ring-offset-2 focus:ring-offset-[#eff1f5] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec] dark:focus:ring-[#89b4fa]/60 dark:focus:ring-offset-[#1e1e2e]"
                        >
                            <svg
                                className="h-4 w-4 shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.8}
                                stroke="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"
                                />
                            </svg>
                            <span>Cetak Bukti</span>
                        </button>
                    </div>
                </div>

                {/* Card Bukti Serah Terima (Light/Dark di layar, bersih putih saat print) */}
                <div className="overflow-hidden rounded-2xl border border-[#ccd0da] bg-white shadow-xl shadow-slate-900/5 transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40 print:rounded-none print:border-gray-300 print:bg-white print:text-gray-900 print:shadow-none">
                    {/* Header Bukti */}
                    <div className="border-b border-[#e6e9ef] bg-[#f8fafc] p-6 text-center dark:border-[#313244] dark:bg-[#11111b]/40 print:border-b-2 print:border-gray-300 print:bg-white">
                        <h2 className="text-xl font-bold tracking-wide text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4] print:text-gray-900">
                            BUKTI SERAH TERIMA BARANG
                        </h2>
                        <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-600">
                            Pos Keamanan FILKOM UB — Gedung F Lantai 1
                        </p>
                        <p className="mt-2 font-mono text-base font-semibold text-[#1e66f5] sm:text-lg dark:text-[#89b4fa] print:text-gray-900">
                            No. {nomorBukti}
                        </p>
                    </div>

                    {/* Isi Detail */}
                    <div className="space-y-6 p-5 sm:p-6">
                        {/* Info Barang */}
                        <div>
                            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                Data Barang
                            </h3>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 print:grid-cols-3">
                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Kode Klaim
                                </dt>
                                <dd className="font-mono font-semibold text-[#1e66f5] sm:col-span-2 dark:text-[#89b4fa] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.kode_klaim || '-'}
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Deskripsi Barang
                                </dt>
                                <dd className="text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.deskripsi_singkat || '-'}
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Lokasi Ditemukan
                                </dt>
                                <dd className="text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.lokasi_ditemukan || '-'}
                                </dd>
                            </dl>
                        </div>

                        <hr className="border-[#e6e9ef] dark:border-[#313244] print:border-gray-200" />

                        {/* Info Pengambil */}
                        <div>
                            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                Data Pengambil
                            </h3>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 print:grid-cols-3">
                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Nama
                                </dt>
                                <dd className="font-medium text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.nama_pengambil || '-'}
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    NIM
                                </dt>
                                <dd className="font-mono text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.nim_pengambil || '-'}
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Email
                                </dt>
                                <dd className="text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {serahTerima?.email_pengambil || '-'}
                                </dd>
                            </dl>
                        </div>

                        <hr className="border-[#e6e9ef] dark:border-[#313244] print:border-gray-200" />

                        {/* Detail Penyerahan */}
                        <div>
                            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                Detail Penyerahan
                            </h3>
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 print:grid-cols-3">
                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Waktu Serah Terima
                                </dt>
                                <dd className="text-[#1e1e2e] sm:col-span-2 dark:text-[#cdd6f4] print:col-span-2 print:text-gray-900">
                                    {formatWaktuLengkap(
                                        serahTerima?.waktu_serah_terima,
                                    )}
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Metode Validasi
                                </dt>
                                <dd className="sm:col-span-2 print:col-span-2">
                                    <span
                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium print:border-0 print:bg-transparent print:p-0 print:text-sm print:font-normal print:text-gray-900 ${
                                            isQrMethod(
                                                serahTerima?.metode_validasi,
                                            )
                                                ? 'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/15 dark:text-[#89b4fa]'
                                                : 'border-violet-500/30 bg-violet-50 text-violet-700 dark:border-[#cba6f7]/30 dark:bg-[#cba6f7]/15 dark:text-[#cba6f7]'
                                        }`}
                                    >
                                        {labelMetode(
                                            serahTerima?.metode_validasi,
                                        )}
                                    </span>
                                </dd>

                                <dt className="font-medium text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-500">
                                    Dicatat Pada
                                </dt>
                                <dd className="text-[#5c5f77] sm:col-span-2 dark:text-[#a6adc8] print:col-span-2 print:text-gray-600">
                                    {formatWaktuLengkap(
                                        serahTerima?.created_at,
                                    )}
                                </dd>
                            </dl>
                        </div>

                        {/* Area Tanda Tangan */}
                        <div className="mt-8 grid grid-cols-2 gap-8 border-t border-[#e6e9ef] pt-8 text-center text-sm dark:border-[#313244] print:mt-12 print:border-gray-200">
                            <div>
                                <p className="text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-600">
                                    Petugas Keamanan
                                </p>
                                <div className="mt-16 border-t border-[#ccd0da] pt-2 dark:border-[#45475a] print:border-gray-400">
                                    <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4] print:text-gray-900">
                                        ( {namaPetugas} )
                                    </p>
                                </div>
                            </div>
                            <div>
                                <p className="text-[#5c5f77] dark:text-[#a6adc8] print:text-gray-600">
                                    Penerima Barang
                                </p>
                                <div className="mt-16 border-t border-[#ccd0da] pt-2 dark:border-[#45475a] print:border-gray-400">
                                    <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4] print:text-gray-900">
                                        ( {serahTerima?.nama_pengambil || '_____________________'} )
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
