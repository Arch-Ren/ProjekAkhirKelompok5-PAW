import { Link } from '@inertiajs/react';
import FormBarangTemuan from '@/Components/FormBarangTemuan';
import MainLayout from '@/Layouts/MainLayout';

export default function Create({
    statusPenemuList = [],
    lokasiList = [],
}) {
    return (
        <MainLayout title="Catat Barang Temuan">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('admin.barang-temuan.index')}
                        className="glass-control inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe]/80 hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:text-[#f5f5f5] dark:hover:border-[#ff9e64]/60 dark:hover:bg-white/[0.10] dark:hover:text-[#ff9e64] dark:focus:ring-[#ff9e64]/40"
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

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#f5f5f5]">
                        Catat Barang Temuan Baru
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a3a3a3]">
                        Barang yang dicatat akan otomatis berstatus{' '}
                        <span className="font-medium text-emerald-600 dark:text-[#a6e3a1]">
                            Tersimpan
                        </span>{' '}
                        dan tampil di katalog publik (tanpa ciri khusus dan data
                        penemu).
                    </p>
                </div>

                <FormBarangTemuan
                    statusPenemuList={statusPenemuList}
                    lokasiList={lokasiList}
                    cancelHref={route('admin.barang-temuan.index')}
                />
            </div>
        </MainLayout>
    );
}
