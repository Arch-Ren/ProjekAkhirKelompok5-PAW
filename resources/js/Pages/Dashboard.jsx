import MainLayout from '@/Layouts/MainLayout';
import { Link, usePage } from '@inertiajs/react';

export default function Dashboard({
    klaimMenunggu = 0,
    barangTersimpan = 0,
    totalBarangTemuan = 0,
    barangTemuanTerbaru = [],
    serahTerimaTerbaru = [],
    statusBarangList = [],
    links = {},
}) {
    const { auth } = usePage().props;

    const formatTanggal = (dateStr) => {
        if (!dateStr) {
            return '-';
        }

        const parsed = new Date(dateStr);
        if (Number.isNaN(parsed.getTime())) {
            return dateStr;
        }

        return parsed.toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const labelMetode = (metode) =>
        metode === 'qr_form' || metode === 'Scan QR' ? 'QR Form' : 'KTM';

    const statusBarangBadgeMap = {
        [statusBarangList[0]]:
            'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#a6e3a1]/30 dark:bg-[#a6e3a1]/15 dark:text-[#a6e3a1]',
        [statusBarangList[1]]:
            'border-[#1e66f5]/30 bg-[#dbeafe] text-[#1d4ed8] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/15 dark:text-[#89b4fa]',
        [statusBarangList[2]]:
            'border-rose-500/30 bg-rose-500/10 text-[#e11d48] dark:border-[#f38ba8]/30 dark:bg-[#f38ba8]/15 dark:text-[#f38ba8]',
    };

    const menuPengelolaan = [
        {
            judul: 'Kelola Akun Admin',
            deskripsi: 'Tambah, ubah, dan hapus akun petugas admin.',
            href: links.akunAdmin,
        },
        {
            judul: 'Catat Serah Terima',
            deskripsi: 'Input penyerahan barang untuk klaim disetujui.',
            href: links.serahTerimaCreate,
        },
        {
            judul: 'Riwayat Serah Terima',
            deskripsi: 'Lihat daftar dan bukti serah terima barang.',
            href: links.serahTerima,
        },
        {
            judul: 'Verifikasi Klaim',
            deskripsi: 'Tinjau, setujui, atau tolak pengajuan klaim.',
            href: links.klaim,
        },
        {
            judul: 'Barang Temuan',
            deskripsi: 'Kelola daftar barang temuan di pos keamanan.',
            href: links.barangTemuan,
        },
        {
            judul: 'Laporan Kehilangan',
            deskripsi: 'Kelola laporan kehilangan barang dari mahasiswa.',
            href: links.laporanKehilangan,
        },
    ];

    return (
        <MainLayout title="Dashboard Admin">
            <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-4 sm:px-6 lg:px-8 xl:px-6 2xl:px-8">
                {/* Sambutan, Barang Tersimpan, & Ringkasan Klaim Menunggu */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <div className="flex flex-col justify-between rounded-xl border border-[#ccd0da] bg-white p-6 shadow-sm transition-colors duration-200 md:col-span-2 dark:border-[#313244] dark:bg-[#181825]">
                        <div>
                            <h1 className="text-xl font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                                Selamat datang,{' '}
                                {auth.user?.nama_admin ?? auth.user?.name}
                            </h1>
                            <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                Sistem Pengelolaan Barang Temuan &amp;
                                Kehilangan FILKOM UB (Pos Keamanan Gedung F
                                Lantai 1).
                            </p>
                        </div>
                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            {links.profil && (
                                <Link
                                    href={links.profil}
                                    className="inline-flex items-center text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                >
                                    Kelola Profil &amp; Ubah Kata Sandi &rarr;
                                </Link>
                            )}
                            <Link
                                href="/"
                                className="inline-flex items-center text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#74c7ec] dark:hover:text-[#89b4fa]"
                            >
                                Lihat Katalog Publik &rarr;
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-[#ccd0da] bg-white p-6 shadow-sm transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825]">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Barang Temuan Tersimpan
                            </p>
                            <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-[#a6e3a1]">
                                {barangTersimpan}
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Dari total {totalBarangTemuan} barang temuan
                                tercatat.
                            </p>
                        </div>
                        {links.barangTemuan && (
                            <div className="mt-6">
                                <Link
                                    href={links.barangTemuan}
                                    className="inline-flex items-center text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                >
                                    Kelola Barang Temuan &rarr;
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-[#ccd0da] bg-white p-6 shadow-sm transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825]">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                Klaim Menunggu Verifikasi
                            </p>
                            <p className="mt-2 text-3xl font-bold text-amber-600 dark:text-[#f9e2af]">
                                {klaimMenunggu}
                            </p>
                            <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                Klaim berstatus Diajukan yang perlu ditinjau.
                            </p>
                        </div>
                        {links.klaim && (
                            <div className="mt-6">
                                <Link
                                    href={links.klaim}
                                    className="inline-flex items-center text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                >
                                    Lihat Daftar Klaim &rarr;
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Menu Navigasi Halaman Pengelolaan */}
                <div className="rounded-xl border border-[#ccd0da] bg-white p-6 shadow-sm transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825]">
                    <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                        Menu Pengelolaan
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {menuPengelolaan.map((menu) =>
                            menu.href ? (
                                <Link
                                    key={menu.judul}
                                    href={menu.href}
                                    className="block rounded-lg border border-[#ccd0da] bg-[#f8fafc] p-4 transition hover:border-[#1e66f5]/50 hover:bg-[#eff6ff] dark:border-[#313244] dark:bg-[#1e1e2e] dark:hover:border-[#89b4fa]/60 dark:hover:bg-[#313244]/60"
                                >
                                    <p className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                        {menu.judul}
                                    </p>
                                    <p className="mt-1 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                        {menu.deskripsi}
                                    </p>
                                </Link>
                            ) : (
                                <div
                                    key={menu.judul}
                                    className="rounded-lg border border-dashed border-[#ccd0da] bg-[#f8fafc]/60 p-4 opacity-60 dark:border-[#313244] dark:bg-[#1e1e2e]/50"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium text-[#5c5f77] dark:text-[#a6adc8]">
                                            {menu.judul}
                                        </p>
                                        <span className="rounded bg-[#e6e9ef] px-2 py-0.5 text-[10px] font-medium text-[#5c5f77] dark:bg-[#313244] dark:text-[#a6adc8]">
                                            Belum tersedia
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-[#8c8fa1] dark:text-[#6c7086]">
                                        {menu.deskripsi}
                                    </p>
                                </div>
                            ),
                        )}
                    </div>
                </div>

                {/* 5 Barang Temuan Terbaru */}
                <div className="overflow-hidden rounded-xl border border-[#ccd0da] bg-white shadow-sm transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e9ef] px-6 py-4 dark:border-[#313244]">
                        <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                            5 Barang Temuan Terbaru
                        </h2>
                        <div className="flex items-center gap-3">
                            {links.barangTemuanCreate && (
                                <Link
                                    href={links.barangTemuanCreate}
                                    className="rounded-lg bg-[#1e66f5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1d4ed8] dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                                >
                                    + Catat Barang
                                </Link>
                            )}
                            {links.barangTemuan && (
                                <Link
                                    href={links.barangTemuan}
                                    className="text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                >
                                    Lihat Semua &rarr;
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#ccd0da] dark:divide-[#313244]">
                            <thead className="bg-[#f8fafc] dark:bg-[#11111b]/60">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Barang Temuan
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Lokasi
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Penemu
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Waktu Ditemukan
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e6e9ef] dark:divide-[#313244]">
                                {barangTemuanTerbaru.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-8 text-center text-sm text-[#5c5f77] dark:text-[#a6adc8]"
                                        >
                                            Belum ada data barang temuan.
                                        </td>
                                    </tr>
                                ) : (
                                    barangTemuanTerbaru.map((item) => (
                                        <tr
                                            key={item.id_barang}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#313244]/30"
                                        >
                                            <td className="max-w-xs truncate px-6 py-4 text-sm font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                {item.deskripsi_singkat}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                                {item.lokasi_ditemukan}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                <div>
                                                    {item.nama_penemu || '-'}
                                                </div>
                                                <div className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                    {item.status_penemu || ''}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                                {formatTanggal(
                                                    item.waktu_ditemukan,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                                        statusBarangBadgeMap[
                                                            item.status_barang
                                                        ] ??
                                                        'border-[#ccd0da] bg-[#f8fafc] text-[#1e1e2e] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4]'
                                                    }`}
                                                >
                                                    {item.status_barang}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                {item.show_url ? (
                                                    <Link
                                                        href={item.show_url}
                                                        className="font-medium text-[#1e66f5] hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                                    >
                                                        Detail
                                                    </Link>
                                                ) : (
                                                    <span className="text-[#8c8fa1] dark:text-[#6c7086]">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 5 Serah Terima Terbaru */}
                <div className="overflow-hidden rounded-xl border border-[#ccd0da] bg-white shadow-sm transition-colors duration-200 dark:border-[#313244] dark:bg-[#181825]">
                    <div className="flex items-center justify-between border-b border-[#e6e9ef] px-6 py-4 dark:border-[#313244]">
                        <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#cdd6f4]">
                            5 Serah Terima Terbaru
                        </h2>
                        {links.serahTerima && (
                            <Link
                                href={links.serahTerima}
                                className="text-sm font-medium text-[#1e66f5] transition hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                            >
                                Lihat Semua &rarr;
                            </Link>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#ccd0da] dark:divide-[#313244]">
                            <thead className="bg-[#f8fafc] dark:bg-[#11111b]/60">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Kode Klaim
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Barang
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Pengambil
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Metode
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Waktu Serah
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-[#5c5f77] dark:text-[#a6adc8]">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e6e9ef] dark:divide-[#313244]">
                                {serahTerimaTerbaru.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-8 text-center text-sm text-[#5c5f77] dark:text-[#a6adc8]"
                                        >
                                            Belum ada data serah terima terbaru.
                                        </td>
                                    </tr>
                                ) : (
                                    serahTerimaTerbaru.map((item) => (
                                        <tr
                                            key={item.id_serah_terima}
                                            className="transition hover:bg-[#f1f5f9]/80 dark:hover:bg-[#313244]/30"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                {item.kode_klaim}
                                            </td>
                                            <td className="max-w-xs truncate px-6 py-4 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                {item.deskripsi_singkat}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-[#1e1e2e] dark:text-[#cdd6f4]">
                                                <div>{item.nama_pengambil}</div>
                                                <div className="text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                                    {item.nim_pengambil}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        item.metode_validasi ===
                                                            'qr_form' ||
                                                        item.metode_validasi ===
                                                            'Scan QR'
                                                            ? 'bg-[#dbeafe] text-[#1d4ed8] dark:bg-[#89b4fa]/15 dark:text-[#89b4fa]'
                                                            : 'bg-violet-100 text-violet-700 dark:bg-[#cba6f7]/15 dark:text-[#cba6f7]'
                                                    }`}
                                                >
                                                    {labelMetode(
                                                        item.metode_validasi,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                                                {formatTanggal(
                                                    item.waktu_serah_terima,
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                {item.show_url ? (
                                                    <Link
                                                        href={item.show_url}
                                                        className="font-medium text-[#1e66f5] hover:text-[#1d4ed8] dark:text-[#89b4fa] dark:hover:text-[#74c7ec]"
                                                    >
                                                        Lihat Bukti
                                                    </Link>
                                                ) : (
                                                    <span className="text-[#8c8fa1] dark:text-[#6c7086]">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
